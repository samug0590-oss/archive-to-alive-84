import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { MODELO_POR_DEFECTO, URL_CHAT, faq, modelosGratis, promptSistema } from "@/lib/riwi-ia.server";

const Entrada = z.object({
  pregunta: z.string().trim().min(1).max(500),
  modelo: z.string().max(120).optional(),
  historial: z
    .array(z.object({ rol: z.enum(["usuario", "asistente"]), texto: z.string().max(4000) }))
    .max(12)
    .default([]),
});

const fallo = (codigo: string, status: number) => Response.json({ codigo }, { status });
const limpiar = (t: string) => faq.ocultarDatosPersonales(t).texto;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const clave = process.env["OPENROUTER_API_KEY"];
        if (!clave) return fallo("sin_clave", 503);

        const parsed = Entrada.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return fallo("entrada", 400);
        const { historial } = parsed.data;
        const modelo = MODELO_POR_DEFECTO; // fixed; client value ignored
        // Ley 1581: sanitize again on the server before anything leaves for the external API.
        const pregunta = limpiar(parsed.data.pregunta);

        // High impact: never sent to the model; fixed human handoff.
        const local = faq.buscarRespuesta(pregunta);
        if (local.tipo === "derivar") return fallo("derivar", 409);

        let permitidos;
        try {
          permitidos = await modelosGratis();
        } catch (e) {
          console.error("[chat] catalogo", e);
          return fallo("conexion", 502);
        }
        if (!permitidos.some((m) => m.id === modelo)) return fallo("modelo_no_gratis", 400);

        const mensajes = [
          { role: "system", content: promptSistema() },
          ...historial.map((m) => ({ role: m.rol === "usuario" ? "user" : "assistant", content: limpiar(m.texto) })),
          { role: "user", content: pregunta },
        ];

        let r: Response;
        try {
          r = await fetch(URL_CHAT, {
            method: "POST",
            headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", "X-Title": "Asistente RIWI" },
            body: JSON.stringify({ model: modelo, messages: mensajes, stream: true, temperature: 0.2, max_tokens: 600 }),
          });
        } catch (e) {
          console.error("[chat] red", e);
          return fallo("conexion", 502);
        }
        if (!r.ok || !r.body) {
          console.error("[chat] openrouter", r.status, await r.text().catch(() => ""));
          if (r.status === 429) return fallo("limite", 429);
          if (r.status === 401 || r.status === 403) return fallo("sin_clave", 503);
          return fallo("no_disponible", 503);
        }

        const lector = r.body.getReader();
        const dec = new TextDecoder();
        const enc = new TextEncoder();
        const salida = new ReadableStream<Uint8Array>({
          async start(ctrl) {
            let buffer = "";
            try {
              for (;;) {
                const { done, value } = await lector.read();
                if (done) break;
                buffer += dec.decode(value, { stream: true });
                const lineas = buffer.split("\n");
                buffer = lineas.pop() ?? "";
                for (const l of lineas) {
                  const t = l.trim();
                  if (!t.startsWith("data:")) continue;
                  const d = t.slice(5).trim();
                  if (d === "[DONE]") continue;
                  try {
                    const j = JSON.parse(d) as { choices?: { delta?: { content?: string } }[]; error?: unknown };
                    if (j.error) { console.error("[chat] stream", j.error); ctrl.enqueue(enc.encode("\u0000ERROR")); continue; }
                    const txt = j.choices?.[0]?.delta?.content;
                    if (txt) ctrl.enqueue(enc.encode(txt));
                  } catch { /* partial keep-alive line */ }
                }
              }
            } catch (e) {
              console.error("[chat] corte", e);
              ctrl.enqueue(enc.encode("\u0000ERROR"));
            }
            ctrl.close();
          },
        });
        return new Response(salida, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
      },
    },
  },
});

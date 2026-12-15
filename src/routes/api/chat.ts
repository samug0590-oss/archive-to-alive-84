import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { clienteOpenRouter, elegirPorDefecto, faq, modelosGratis, promptSistema } from "@/lib/riwi-ia.server";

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
// Stream markers the client strips: model is reasoning (keeps the loading state alive) / upstream error.
const PENSANDO = "\u0000PENSANDO";
const ERROR = "\u0000ERROR";

function codigoDeEstado(status: number): { codigo: string; status: number } {
  if (status === 429) return { codigo: "limite", status: 429 };
  if (status === 401 || status === 403) return { codigo: "sin_clave", status: 503 };
  if (status === 402) return { codigo: "modelo_no_gratis", status: 400 };
  return { codigo: "no_disponible", status: 503 };
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const clave = process.env["OPENROUTER_API_KEY"];
        if (!clave) return fallo("sin_clave", 503);

        const parsed = Entrada.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return fallo("entrada", 400);
        const { historial } = parsed.data;
        // Ley 1581: mask personal data again on the server before anything leaves for OpenRouter.
        const pregunta = limpiar(parsed.data.pregunta);

        // High impact: never sent to the model; fixed human handoff.
        const local = faq.buscarRespuesta(pregunta);
        if (local.tipo === "derivar") return fallo("derivar", 409);

        let permitidos;
        try {
          permitidos = await modelosGratis(clave);
        } catch (e) {
          console.error("[chat] catalogo", e instanceof Error ? e.message : "error");
          return fallo("conexion", 502);
        }
        const modelo = parsed.data.modelo ?? elegirPorDefecto(permitidos);
        // Only free (:free, zero prompt/completion price) models; never a paid fallback.
        if (!modelo || !permitidos.some((m) => m.id === modelo)) return fallo("modelo_no_gratis", 400);

        const mensajes = [
          { role: "system" as const, content: promptSistema() },
          ...historial.map((m) => ({
            role: m.rol === "usuario" ? ("user" as const) : ("assistant" as const),
            content: limpiar(m.texto),
          })),
          { role: "user" as const, content: pregunta },
        ];

        let flujo;
        try {
          flujo = await clienteOpenRouter(clave).chat.send(
            { chatRequest: { model: modelo, messages: mensajes, stream: true, temperature: 0.2, maxTokens: 4000 } },
            { signal: request.signal },
          );
        } catch (e) {
          const status = (e as { statusCode?: unknown }).statusCode;
          console.error("[chat] openrouter", typeof status === "number" ? status : "red");
          if (typeof status !== "number") return fallo("conexion", 502);
          const r = codigoDeEstado(status);
          return fallo(r.codigo, r.status);
        }

        const enc = new TextEncoder();
        const salida = new ReadableStream<Uint8Array>({
          async start(ctrl) {
            let ultimoPulso = 0;
            try {
              for await (const trozo of flujo) {
                const delta = trozo.choices[0]?.delta as { content?: string | null; reasoning?: string | null } | undefined;
                const txt = delta?.content;
                if (txt) ctrl.enqueue(enc.encode(txt));
                else if (delta?.reasoning && Date.now() - ultimoPulso > 3000) {
                  ultimoPulso = Date.now();
                  ctrl.enqueue(enc.encode(PENSANDO));
                }
              }
            } catch (e) {
              console.error("[chat] corte", e instanceof Error ? e.message : "error");
              ctrl.enqueue(enc.encode(ERROR));
            }
            ctrl.close();
          },
        });
        return new Response(salida, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Modelo": modelo },
        });
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { elegirPorDefecto, modelosGratis } from "@/lib/riwi-ia.server";

export const Route = createFileRoute("/api/modelos")({
  server: {
    handlers: {
      GET: async () => {
        const clave = process.env["OPENROUTER_API_KEY"];
        if (!clave) return Response.json({ codigo: "sin_clave", modelos: [], porDefecto: null }, { status: 503 });
        try {
          const modelos = await modelosGratis(clave);
          return Response.json(
            { modelos, porDefecto: elegirPorDefecto(modelos) },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch (e) {
          console.error("[modelos] catalogo", e instanceof Error ? e.message : "error");
          return Response.json({ codigo: "conexion", modelos: [], porDefecto: null }, { status: 502 });
        }
      },
    },
  },
});

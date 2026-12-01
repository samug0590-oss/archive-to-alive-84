import { createFileRoute } from "@tanstack/react-router";
import { MODELO_POR_DEFECTO, modelosGratis } from "@/lib/riwi-ia.server";

export const Route = createFileRoute("/api/modelos")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const modelos = await modelosGratis();
          return Response.json({ modelos, porDefecto: MODELO_POR_DEFECTO });
        } catch (e) {
          console.error("[modelos]", e);
          return Response.json({ modelos: [], porDefecto: MODELO_POR_DEFECTO, error: "catalogo" }, { status: 502 });
        }
      },
    },
  },
});

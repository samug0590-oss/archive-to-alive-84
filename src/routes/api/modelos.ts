import { createFileRoute } from "@tanstack/react-router";
import { MODELO_POR_DEFECTO, NOMBRE_MODELO } from "@/lib/riwi-ia.server";

export const Route = createFileRoute("/api/modelos")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({ modelos: [{ id: MODELO_POR_DEFECTO, nombre: NOMBRE_MODELO }], porDefecto: MODELO_POR_DEFECTO });
      },
    },
  },
});

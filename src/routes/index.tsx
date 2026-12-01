import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import riwiCss from "../riwi.css?url";

// Markup ported verbatim from the original prototype; behaviour lives in src/lib/riwi-chat.ts.
const MARKUP = "<div class=\"app\" id=\"app\">\n    <aside class=\"historial\" id=\"historial\" aria-label=\"Historial de chats\">\n      <button type=\"button\" class=\"nuevo-chat\" id=\"nuevo-chat\">\n        <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>\n        Nuevo chat\n      </button>\n\n      <div class=\"historial-cabecera\">\n        <h2 id=\"titulo-historial\">Chats recientes</h2>\n      </div>\n\n      <ul class=\"lista-chats\" id=\"lista-chats\" aria-labelledby=\"titulo-historial\"></ul>\n      <p class=\"historial-vacio\" id=\"historial-vacio\">Aún no tienes conversaciones. Escribe tu primera duda y aparecerá aquí.</p>\n\n      <p class=\"historial-pie\">Los chats se guardan en este navegador.</p>\n    </aside>\n\n    <div class=\"velo\" id=\"velo\" aria-hidden=\"true\"></div>\n\n    <main class=\"chat\" aria-label=\"Chat con el asistente de RIWI\">\n      <header class=\"cabecera\">\n        <div class=\"marca\">\n          <button type=\"button\" class=\"boton-icono menu-movil\" id=\"abrir-historial\" aria-controls=\"historial\" aria-expanded=\"false\" aria-label=\"Abrir historial de chats\">\n            <svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg>\n          </button>\n          <div class=\"logo\" aria-hidden=\"true\">RIWI</div>\n          <div>\n            <h1>Asistente RIWI</h1>\n            <p>Resuelve dudas frecuentes sobre el programa</p>\n          </div>\n        </div>\n        <div class=\"acciones\">\n          <span class=\"estado\">Demo · respuestas predeterminadas</span>\n          <button type=\"button\" class=\"boton-icono\" id=\"cambiar-tema\" aria-pressed=\"false\" aria-label=\"Activar modo oscuro\" title=\"Cambiar tema\">\n            <svg class=\"icono-luna\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg>\n            <svg class=\"icono-sol\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>\n          </button>\n        </div>\n      </header>\n\n      <p class=\"aviso\">⚠️ Respuestas generadas con IA: pueden contener errores. Confirma siempre en los canales oficiales de RIWI.</p>\n\n      <section id=\"conversacion\" class=\"conversacion\" aria-label=\"Conversación\" aria-live=\"polite\"></section>\n\n      <div class=\"barra-humano\">\n        <a class=\"humano\" href=\"#coach\">🙋 Hablar con un coach</a>\n      </div>\n\n      <section id=\"coach\" class=\"seccion-destino\">\n        <h2>Hablar con un coach</h2>\n        <p>Si el asistente no resuelve tu duda, escríbele a tu coach o al equipo de RIWI por los canales oficiales. Una persona del equipo te responderá.</p>\n      </section>\n\n      <form id=\"formulario\" aria-label=\"Enviar una pregunta\" novalidate>\n        <label for=\"pregunta\">Tu pregunta</label>\n        <textarea id=\"pregunta\" name=\"pregunta\" rows=\"1\" placeholder=\"Escribe tu duda…\" maxlength=\"500\" aria-describedby=\"ayuda-error ayuda-teclado\"></textarea>\n        <button id=\"enviar\" type=\"submit\" disabled>Enviar</button>\n        <div class=\"pie-form\">\n          <p id=\"ayuda-error\" class=\"ayuda-error\" aria-live=\"polite\"></p>\n          <p id=\"ayuda-teclado\">Enter para enviar · Shift + Enter para nueva línea · <span id=\"contador\">0</span>/500</p>\n        </div>\n      </form>\n    </main>\n  </div>";

const TEMA_INICIAL = `(function(){var g=null;try{g=localStorage.getItem("riwi-tema")}catch(e){}var o=g?g==="oscuro":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-tema",o?"oscuro":"claro")})();`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Asistente RIWI · Prototipo interactivo" },
      { name: "description", content: "Resuelve dudas frecuentes sobre el programa de formación de RIWI." },
      { property: "og:title", content: "Asistente RIWI" },
      { property: "og:description", content: "Resuelve dudas frecuentes sobre el programa de formación de RIWI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "color-scheme", content: "light dark" },
    ],
    links: [{ rel: "stylesheet", href: riwiCss }],
    scripts: [{ children: TEMA_INICIAL }],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    void import("../lib/riwi-chat").then((m) => m.iniciarChat());
  }, []);
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

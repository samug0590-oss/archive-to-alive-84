// @ts-nocheck -- verbatim port of the original prototype chat UI script
import "./riwi-faq";

export function iniciarChat() {
  if (document.documentElement.dataset.riwiIniciado) return;
  document.documentElement.dataset.riwiIniciado = "1";

      var CLAVE_CHATS = "riwi-chats";
      var CLAVE_ACTIVO = "riwi-chat-activo";
      var SUGERENCIAS = [
        "¿Qué es RIWI?",
        "¿Qué necesito para ingresar?",
        "¿Qué voy a aprender?",
        "¿Cómo funcionan las becas?"
      ];

      var app = document.getElementById("app");
      var conversacion = document.getElementById("conversacion");
      var formulario = document.getElementById("formulario");
      var campo = document.getElementById("pregunta");
      var boton = document.getElementById("enviar");
      var ayuda = document.getElementById("ayuda-error");
      var contador = document.getElementById("contador");
      var lista = document.getElementById("lista-chats");
      var vacio = document.getElementById("historial-vacio");
      var botonNuevo = document.getElementById("nuevo-chat");
      var botonTema = document.getElementById("cambiar-tema");
      var botonMenu = document.getElementById("abrir-historial");
      var velo = document.getElementById("velo");

      var chats = leer(CLAVE_CHATS, []);
      var activoId = leer(CLAVE_ACTIVO, null);
      var pendientes = {};

      if (!chats.some(function (c) { return c.id === activoId; })) activoId = null;

      function leer(clave, porDefecto) {
        try {
          var valor = localStorage.getItem(clave);
          return valor ? JSON.parse(valor) : porDefecto;
        } catch (e) { return porDefecto; }
      }

      function guardar() {
        try {
          localStorage.setItem(CLAVE_CHATS, JSON.stringify(chats));
          localStorage.setItem(CLAVE_ACTIVO, JSON.stringify(activoId));
        } catch (e) {}
      }

      function chatActivo() {
        return chats.find(function (c) { return c.id === activoId; }) || null;
      }

      /* ---------- Tema ---------- */
      function aplicarTema(tema) {
        document.documentElement.setAttribute("data-tema", tema);
        var oscuro = tema === "oscuro";
        botonTema.setAttribute("aria-pressed", String(oscuro));
        botonTema.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
      }

      botonTema.addEventListener("click", function () {
        var siguiente = document.documentElement.getAttribute("data-tema") === "oscuro" ? "claro" : "oscuro";
        aplicarTema(siguiente);
        try { localStorage.setItem("riwi-tema", siguiente); } catch (e) {}
      });

      aplicarTema(document.documentElement.getAttribute("data-tema"));

      /* ---------- Historial ---------- */
      function formatearFecha(ms) {
        var fecha = new Date(ms);
        var hoy = new Date();
        if (fecha.toDateString() === hoy.toDateString()) {
          return "Hoy, " + fecha.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
        }
        return fecha.toLocaleDateString("es-CO", { day: "numeric", month: "short" });
      }

      function pintarHistorial() {
        lista.innerHTML = "";
        var ordenados = chats.slice().sort(function (a, b) { return b.actualizado - a.actualizado; });
        vacio.hidden = ordenados.length > 0;

        ordenados.forEach(function (chat) {
          var li = document.createElement("li");
          li.className = "item-chat" + (chat.id === activoId ? " activo" : "");

          var abrir = document.createElement("button");
          abrir.type = "button";
          abrir.className = "abrir-chat";
          abrir.dataset.id = chat.id;
          if (chat.id === activoId) abrir.setAttribute("aria-current", "true");

          var titulo = document.createElement("span");
          titulo.className = "titulo";
          titulo.textContent = chat.titulo;
          var fecha = document.createElement("span");
          fecha.className = "fecha";
          fecha.textContent = formatearFecha(chat.actualizado) + " · " + chat.mensajes.length + " mensajes";
          abrir.appendChild(titulo);
          abrir.appendChild(fecha);

          var borrar = document.createElement("button");
          borrar.type = "button";
          borrar.className = "borrar-chat";
          borrar.dataset.borrar = chat.id;
          borrar.setAttribute("aria-label", "Eliminar chat: " + chat.titulo);
          borrar.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

          li.appendChild(abrir);
          li.appendChild(borrar);
          lista.appendChild(li);
        });
      }

      lista.addEventListener("click", function (evento) {
        var borrar = evento.target.closest("[data-borrar]");
        if (borrar) {
          var id = borrar.dataset.borrar;
          chats = chats.filter(function (c) { return c.id !== id; });
          if (activoId === id) activoId = null;
          guardar();
          pintarTodo();
          return;
        }
        var abrir = evento.target.closest(".abrir-chat");
        if (abrir) {
          activoId = abrir.dataset.id;
          guardar();
          pintarTodo();
          cerrarHistorial();
          campo.focus();
        }
      });

      botonNuevo.addEventListener("click", function () {
        activoId = null;
        guardar();
        pintarTodo();
        cerrarHistorial();
        campo.focus();
      });

      function abrirHistorial() {
        app.classList.add("historial-abierto");
        botonMenu.setAttribute("aria-expanded", "true");
      }
      function cerrarHistorial() {
        app.classList.remove("historial-abierto");
        botonMenu.setAttribute("aria-expanded", "false");
      }
      botonMenu.addEventListener("click", abrirHistorial);
      velo.addEventListener("click", cerrarHistorial);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") cerrarHistorial();
      });

      /* ---------- Conversación ---------- */
      function crearBurbuja(mensaje) {
        var burbuja = document.createElement("div");
        var clases = mensaje.rol === "usuario" ? "usuario" : "asistente" + (mensaje.error ? " error" : "");
        burbuja.className = "mensaje " + clases;
        burbuja.appendChild(document.createTextNode(mensaje.texto));

        if (mensaje.fuente) {
          var p = document.createElement("p");
          p.className = "fuente";
          p.appendChild(document.createTextNode("Fuente: "));
          var enlace = document.createElement("a");
          enlace.href = mensaje.fuente.url;
          enlace.target = "_blank";
          enlace.rel = "noopener noreferrer";
          enlace.textContent = mensaje.fuente.texto;
          p.appendChild(enlace);
          burbuja.appendChild(p);
        }
        if (mensaje.error) burbuja.setAttribute("role", "status");
        return burbuja;
      }

      function crearBienvenida() {
        var burbuja = document.createElement("div");
        burbuja.className = "mensaje asistente";
        burbuja.appendChild(document.createTextNode(
          "¡Hola! Soy el asistente de RIWI. Puedo resolver dudas frecuentes sobre el programa. Elige una pregunta o escribe la tuya."
        ));
        var grupo = document.createElement("div");
        grupo.className = "sugerencias";
        grupo.setAttribute("role", "group");
        grupo.setAttribute("aria-label", "Preguntas sugeridas");
        SUGERENCIAS.forEach(function (texto) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "sugerencia";
          b.textContent = texto;
          b.disabled = estaRespondiendo();
          grupo.appendChild(b);
        });
        burbuja.appendChild(grupo);
        return burbuja;
      }

      function crearEscribiendo() {
        var indicador = document.createElement("div");
        indicador.className = "mensaje asistente escribiendo";
        indicador.innerHTML =
          '<span></span><span></span><span></span><span class="sr-only">El asistente está escribiendo…</span>';
        return indicador;
      }

      function estaRespondiendo() {
        return activoId !== null && Boolean(pendientes[activoId]);
      }

      function pintarConversacion() {
        conversacion.innerHTML = "";
        conversacion.appendChild(crearBienvenida());
        var chat = chatActivo();
        if (chat) chat.mensajes.forEach(function (m) { conversacion.appendChild(crearBurbuja(m)); });
        if (estaRespondiendo()) conversacion.appendChild(crearEscribiendo());
        conversacion.scrollTop = conversacion.scrollHeight;
      }

      function actualizarBoton() {
        boton.disabled = estaRespondiendo() || campo.value.trim() === "";
        contador.textContent = campo.value.length;
      }

      function pintarTodo() {
        pintarHistorial();
        pintarConversacion();
        actualizarBoton();
      }

      function ajustarAltura() {
        campo.style.height = "auto";
        campo.style.height = Math.min(campo.scrollHeight, 160) + "px";
      }

      function enviarPregunta(texto) {
        var pregunta = texto.trim();
        if (!pregunta) {
          ayuda.textContent = "Escribe una pregunta antes de enviar.";
          campo.setAttribute("aria-invalid", "true");
          campo.focus();
          return;
        }
        if (estaRespondiendo()) return;

        var chat = chatActivo();
        if (!chat) {
          chat = {
            id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            titulo: pregunta.length > 42 ? pregunta.slice(0, 42).trim() + "…" : pregunta,
            mensajes: [],
            actualizado: Date.now()
          };
          chats.push(chat);
          activoId = chat.id;
        }

        ayuda.textContent = "";
        campo.removeAttribute("aria-invalid");
        campo.value = "";
        ajustarAltura();

        chat.mensajes.push({ rol: "usuario", texto: pregunta });
        chat.actualizado = Date.now();
        pendientes[chat.id] = true;
        guardar();
        pintarTodo();

        var idDelChat = chat.id;
        setTimeout(function () {
          var resultado;
          try {
            resultado = window.RiwiFAQ.buscarRespuesta(pregunta);
          } catch (fallo) {
            console.error("No se pudo generar la respuesta:", fallo);
            resultado = {
              tipo: "error",
              texto: "No tengo información suficiente para responder esa pregunta. Te recomiendo consultar los canales oficiales de RIWI para obtener información confirmada. ¿Puedo ayudarte con otra consulta sobre nuestro programa?"
            };
          }
          var respuesta = { rol: "asistente", texto: resultado.texto };
          if (resultado.tipo === "respuesta" && resultado.fuente) respuesta.fuente = resultado.fuente;
          if (resultado.tipo !== "respuesta" && resultado.tipo !== "saludo") respuesta.error = true;

          delete pendientes[idDelChat];
          var destino = chats.find(function (c) { return c.id === idDelChat; });
          if (destino) {
            destino.mensajes.push(respuesta);
            destino.actualizado = Date.now();
            guardar();
          }
          pintarTodo();
          if (activoId === idDelChat) campo.focus();
        }, 700 + Math.random() * 600);
      }

      formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        enviarPregunta(campo.value);
      });

      campo.addEventListener("keydown", function (evento) {
        if (evento.key !== "Enter" || evento.shiftKey) return;
        if (evento.isComposing || evento.keyCode === 229) return;
        evento.preventDefault();
        enviarPregunta(campo.value);
      });

      campo.addEventListener("input", function () {
        if (campo.value.trim()) {
          ayuda.textContent = "";
          campo.removeAttribute("aria-invalid");
        }
        ajustarAltura();
        actualizarBoton();
      });

      conversacion.addEventListener("click", function (evento) {
        var sugerencia = evento.target.closest(".sugerencia");
        if (sugerencia && !sugerencia.disabled) enviarPregunta(sugerencia.textContent);
      });

      pintarTodo();
    }

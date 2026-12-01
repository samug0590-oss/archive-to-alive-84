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

      var CLAVE_CONSENTIMIENTO = "riwi-consentimiento";
      var consentimiento = leer(CLAVE_CONSENTIMIENTO, null); // "si" | "no" | null
      var panelConsentimiento = document.getElementById("consentimiento");
      var pieHistorial = document.getElementById("historial-pie");

      // Sin consentimiento expreso no se lee ni se guarda nada del chat.
      var chats = consentimiento === "si" ? leer(CLAVE_CHATS, []) : [];
      var activoId = leer(CLAVE_ACTIVO, null);
      var pendientes = {};
      var selectorModelo = document.getElementById("modelo");
      var CLAVE_MODELO = "riwi-modelo";
      var MODELO_POR_DEFECTO = "particle-ai/particle-1:free";
      var nombresModelos = {};

      /* ---------- Selector de modelos gratuitos ---------- */
      function cargarModelos() {
        var preferido = leer(CLAVE_MODELO, MODELO_POR_DEFECTO);
        fetch("/api/modelos")
          .then(function (r) { return r.json(); })
          .then(function (datos) {
            var modelos = datos.modelos || [];
            if (!modelos.length) modelos = [{ id: MODELO_POR_DEFECTO, nombre: "Particle-1" }];
            selectorModelo.innerHTML = "";
            modelos.forEach(function (m) {
              nombresModelos[m.id] = m.nombre;
              var o = document.createElement("option");
              o.value = m.id;
              o.textContent = m.nombre + " (gratis)";
              selectorModelo.appendChild(o);
            });
            var elegido = modelos.some(function (m) { return m.id === preferido; }) ? preferido
              : (modelos.some(function (m) { return m.id === datos.porDefecto; }) ? datos.porDefecto : modelos[0].id);
            selectorModelo.value = elegido;
          })
          .catch(function () {
            selectorModelo.innerHTML = '<option value="' + MODELO_POR_DEFECTO + '">Particle-1 (gratis)</option>';
          });
      }
      selectorModelo.addEventListener("change", function () {
        try { localStorage.setItem(CLAVE_MODELO, JSON.stringify(selectorModelo.value)); } catch (e) {}
      });

      var ERRORES = {
        limite: "El modelo gratuito alcanzó su límite de uso por ahora. Espera un minuto e inténtalo de nuevo, o elige otro modelo arriba.",
        no_disponible: "El modelo elegido no está disponible en este momento. Prueba con otro modelo gratuito del selector o inténtalo más tarde.",
        modelo_no_gratis: "Ese modelo ya no es gratuito, así que no lo usamos. Elige otro modelo del selector.",
        conexion: "No pudimos conectar con el servicio de IA. Revisa tu conexión a internet e inténtalo de nuevo.",
        sin_clave: "El asistente con IA no está configurado todavía. Mientras tanto, consulta los canales oficiales de RIWI.",
        entrada: "No pudimos procesar tu pregunta. Intenta escribirla de otra forma."
      };

      if (!chats.some(function (c) { return c.id === activoId; })) activoId = null;

      function leer(clave, porDefecto) {
        try {
          var valor = localStorage.getItem(clave);
          return valor ? JSON.parse(valor) : porDefecto;
        } catch (e) { return porDefecto; }
      }

      function guardar() {
        if (consentimiento !== "si") return;
        try {
          localStorage.setItem(CLAVE_CHATS, JSON.stringify(chats));
          localStorage.setItem(CLAVE_ACTIVO, JSON.stringify(activoId));
        } catch (e) {}
      }

      function chatActivo() {
        return chats.find(function (c) { return c.id === activoId; }) || null;
      }

      /* ---------- Consentimiento ---------- */
      function pintarConsentimiento() {
        panelConsentimiento.hidden = consentimiento !== null;
        pieHistorial.textContent = consentimiento === "si"
          ? "Guardamos tus chats (ya sin datos personales) solo en este navegador. Puedes borrarlos o retirar el permiso."
          : "Tus chats no se guardan: se pierden al cerrar o recargar la página.";
        var retirar = document.getElementById("cambiar-consentimiento");
        retirar.textContent = consentimiento === "si" ? "Dejar de guardar y borrar mis chats" : "Cambiar preferencia de guardado";
      }

      function decidir(valor) {
        consentimiento = valor;
        try {
          localStorage.setItem(CLAVE_CONSENTIMIENTO, JSON.stringify(valor));
          if (valor !== "si") {
            localStorage.removeItem(CLAVE_CHATS);
            localStorage.removeItem(CLAVE_ACTIVO);
          }
        } catch (e) {}
        guardar();
        pintarConsentimiento();
      }

      document.getElementById("aceptar-guardado").addEventListener("click", function () { decidir("si"); });
      document.getElementById("rechazar-guardado").addEventListener("click", function () { decidir("no"); });
      document.getElementById("cambiar-consentimiento").addEventListener("click", function () {
        if (consentimiento === "si") {
          chats = [];
          activoId = null;
          decidir("no");
          pintarTodo();
        } else {
          consentimiento = null;
          try { localStorage.removeItem(CLAVE_CONSENTIMIENTO); } catch (e) {}
          pintarConsentimiento();
        }
      });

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
        if (mensaje.rol !== "usuario") {
          var etiqueta = document.createElement("span");
          etiqueta.className = "etiqueta-auto";
          etiqueta.textContent = mensaje.modelo
            ? "Generado con IA · " + (nombresModelos[mensaje.modelo] || mensaje.modelo)
            : "Respuesta automática";
          burbuja.appendChild(etiqueta);
        }
        burbuja.appendChild(document.createTextNode(mensaje.texto));

        if (mensaje.regla) {
          var regla = document.createElement("p");
          regla.className = "fuente regla";
          regla.textContent = "Por qué: " + mensaje.regla;
          burbuja.appendChild(regla);
        }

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
        var etiqueta = document.createElement("span");
        etiqueta.className = "etiqueta-auto";
        etiqueta.textContent = "Respuesta automática";
        burbuja.appendChild(etiqueta);
        burbuja.appendChild(document.createTextNode(
          "¡Hola! Soy el asistente automático de RIWI. Resuelvo dudas frecuentes sobre el programa; no tomo decisiones sobre tu caso. No necesito tu nombre ni tus datos personales. Elige una pregunta o escribe la tuya."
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
        if (estaRespondiendo() && pendientes[activoId] !== "transmitiendo") conversacion.appendChild(crearEscribiendo());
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
        var limpieza = window.RiwiFAQ.ocultarDatosPersonales(texto.trim());
        var pregunta = limpieza.texto;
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

        ayuda.textContent = limpieza.ocultos > 0
          ? "Ocultamos datos personales de tu mensaje: no hacen falta para responderte."
          : "";
        campo.removeAttribute("aria-invalid");
        campo.value = "";
        ajustarAltura();

        chat.mensajes.push({ rol: "usuario", texto: pregunta });
        chat.actualizado = Date.now();
        pendientes[chat.id] = true;
        guardar();
        pintarTodo();

        var idDelChat = chat.id;
        var local = window.RiwiFAQ.buscarRespuesta(pregunta);

        function terminar(respuesta) {
          delete pendientes[idDelChat];
          var destino = chats.find(function (c) { return c.id === idDelChat; });
          if (destino) {
            if (respuesta && destino.mensajes.indexOf(respuesta) === -1) destino.mensajes.push(respuesta);
            destino.actualizado = Date.now();
            guardar();
          }
          pintarTodo();
          if (activoId === idDelChat) campo.focus();
        }

        // Alto impacto y saludos: respuesta fija, nunca se envían al modelo.
        if (local.tipo === "derivar" || local.tipo === "saludo") {
          setTimeout(function () {
            var r = { rol: "asistente", texto: local.texto };
            if (local.regla) r.regla = local.regla;
            if (local.fuente) r.fuente = local.fuente;
            terminar(r);
          }, 400);
          return;
        }

        var destinoChat = chats.find(function (c) { return c.id === idDelChat; });
        var historial = destinoChat.mensajes.slice(0, -1).slice(-10).filter(function (m) { return !m.error; })
          .map(function (m) { return { rol: m.rol, texto: m.texto }; });
        var modelo = selectorModelo.value || MODELO_POR_DEFECTO;
        var respuesta = null;
        var programado = false;

        function repintarPronto() {
          if (programado) return;
          programado = true;
          requestAnimationFrame(function () { programado = false; if (activoId === idDelChat) pintarConversacion(); });
        }

        function mostrarError(codigo) {
          var texto = ERRORES[codigo] || ERRORES.conexion;
          if (local.tipo === "respuesta") texto += "\n\nMientras tanto, esta es la respuesta fija de nuestras preguntas frecuentes: " + local.texto;
          var r = { rol: "asistente", texto: texto, error: true };
          if (local.tipo === "respuesta") { r.regla = local.regla; r.fuente = local.fuente; }
          if (respuesta && destinoChat) destinoChat.mensajes.splice(destinoChat.mensajes.indexOf(respuesta), 1);
          terminar(r);
        }

        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pregunta: pregunta, modelo: modelo, historial: historial })
        }).then(function (r) {
          if (!r.ok || !r.body) {
            return r.json().catch(function () { return {}; }).then(function (j) {
              if (j.codigo === "derivar") {
                terminar({ rol: "asistente", texto: local.texto, regla: local.regla, fuente: local.fuente });
              } else {
                mostrarError(j.codigo || (r.status === 429 ? "limite" : "no_disponible"));
              }
            });
          }
          var lector = r.body.getReader();
          var dec = new TextDecoder();
          var bruto = "";
          function leerTrozo() {
            return lector.read().then(function (paso) {
              if (paso.done) {
                if (!bruto.trim()) return mostrarError("no_disponible");
                var partes = bruto.split(/\n?\s*\**Regla\**:\s*/i);
                respuesta.texto = partes[0].trim();
                respuesta.regla = (partes[1] ? partes[1].trim() + " · " : "") + "Generado por un modelo de IA con las reglas de RIWI; verifica en la fuente oficial.";
                return terminar(respuesta);
              }
              var trozo = dec.decode(paso.value, { stream: true });
              if (trozo.indexOf("\u0000ERROR") !== -1) { lector.cancel(); return mostrarError("no_disponible"); }
              bruto += trozo;
              if (!respuesta) {
                respuesta = { rol: "asistente", texto: "", modelo: modelo, fuente: { texto: "Sitio oficial de RIWI", url: "https://riwi.io" } };
                destinoChat.mensajes.push(respuesta);
                delete pendientes[idDelChat];
                pendientes[idDelChat] = "transmitiendo";
              }
              respuesta.texto = bruto.split(/\n?\s*\**Regla\**:/i)[0];
              repintarPronto();
              return leerTrozo();
            });
          }
          return leerTrozo();
        }).catch(function (fallo) {
          console.error("No se pudo generar la respuesta:", fallo);
          mostrarError("conexion");
        });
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

      cargarModelos();
      pintarConsentimiento();
      pintarTodo();
    }

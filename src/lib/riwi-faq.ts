// @ts-nocheck -- verbatim port of the original prototype FAQ matcher
/*
 * Base de conocimiento del asistente RIWI (maqueta, sin IA).
 * Cada categoría tiene una respuesta fija y una lista de patrones sobre el
 * texto ya normalizado (sin tildes, en minúsculas, sin signos).
 * El orden importa: se evalúa de la categoría más específica a la más general,
 * así "¿Qué edad necesito para ingresar?" va a "edad" y no a "ingreso".
 */
(function (global) {
  var FUENTE = { texto: "Sitio oficial de RIWI", url: "https://riwi.io" };

  var MENSAJE_DESCONOCIDO =
    "No tengo información suficiente para responder esa pregunta. Te recomiendo consultar los canales oficiales de RIWI para obtener información confirmada. ¿Puedo ayudarte con otra consulta sobre nuestro programa?";

  var CATEGORIAS = [
    {
      id: "edad",
      pregunta: "¿Qué edad necesito para ingresar?",
      respuesta:
        "La información de las convocatorias puede establecer rangos de edad específicos. Consulta los requisitos de la convocatoria vigente.",
      patrones: [
        /\bedad(es)?\b/,
        /\bcuantos anos (debo|necesito|tengo que|hay que|piden)\b/,
        /\b(mayor|menor) de edad\b/,
        /\banos (minimo|maximo|como minimo)\b/,
        /\b(soy|estoy) (muy |demasiado )?(viejo|vieja|mayor|joven)\b/
      ]
    },
    {
      id: "programar",
      pregunta: "¿Necesito saber programar?",
      respuesta: "No necesitas experiencia previa en programación para comenzar tu formación.",
      patrones: [
        /\b(saber|se|sepa|conocimientos?|experiencia|bases?|nocion(es)?)\b.*\bprogram/,
        /\bnunca (he )?programado\b/,
        /\bno se programar\b/,
        /\bdesde cero\b/,
        /\bsin (saber|experiencia|conocimientos)\b/,
        /\b(conocimientos?|experiencia) previ/
      ]
    },
    {
      id: "horas",
      pregunta: "¿Cuántas horas debo estudiar?",
      respuesta:
        "La convocatoria publicada contempla una dedicación de tiempo completo. Consulta la jornada específica de cada convocatoria.",
      patrones: [
        /\bcuantas horas\b/,
        /\bhorarios?\b/,
        /\bjornadas?\b/,
        /\btiempo completo\b/,
        /\bmedio tiempo\b/,
        /\bdedicacion\b/,
        /\bhoras (al dia|diarias|por dia|a la semana|semanales|por semana)\b/,
        /\b(trabajar|trabajo) (y|mientras) estudi/,
        /\bestudiar y trabajar\b/,
        /\bcuanto tiempo (debo|tengo que|hay que|se debe) (estudiar|dedicar)/
      ]
    },
    {
      id: "duracion",
      pregunta: "¿Cuánto dura el programa?",
      respuesta:
        "La duración depende de la convocatoria. La información pública del programa menciona aproximadamente 8 meses.",
      patrones: [
        /\bcuanto (dura|duran|tarda)\b/,
        /\bduracion\b/,
        /\bcuantos meses\b/,
        /\bcuanto tiempo (dura|toma|es|tarda|demora)\b/,
        /\b(dura|duran|demora) (el|la|los|las) (programa|formacion|bootcamp|curso|estudios)/
      ]
    },
    {
      id: "virtual",
      pregunta: "¿Las clases son virtuales?",
      respuesta: "El programa de formación publicado por RIWI es presencial.",
      patrones: [
        /\bvirtual(es)?\b/,
        /\bpresencial(es)?\b/,
        /\bremot[oa]s?\b/,
        /\bonline\b/,
        /\ben linea\b/,
        /\bdesde (mi )?casa\b/,
        /\bmodalidad\b/,
        /\bdonde (son|seran|se dan|se dictan) las clases\b/,
        /\bsedes?\b/
      ]
    },
    {
      id: "gratuita",
      pregunta: "¿La formación es gratuita?",
      respuesta: "RIWI ofrece un modelo de beca 100% condonable, sujeto a sus condiciones y compromisos.",
      patrones: [
        /\bgratis\b/,
        /\bgratuit[oa]s?\b/,
        /\bbecas?\b/,
        /\bcuesta\b/,
        /\bcostos?\b/,
        /\bprecio\b/,
        /\bpagar\b/,
        /\bpago\b/,
        /\bcondonable/,
        /\bcobran?\b/,
        /\bmatricula\b/,
        /\bcuanto vale\b/
      ]
    },
    {
      id: "trabajo",
      pregunta: "¿RIWI me ayuda a conseguir trabajo?",
      respuesta:
        "RIWI cuenta con procesos de conexión laboral con empresas aliadas. Esto no garantiza una contratación.",
      patrones: [
        /\btrabajo\b/,
        /\bempleos?\b/,
        /\bempleabilidad\b/,
        /\bcontrat/,
        /\bempresas?\b/,
        /\blaboral(es)?\b/,
        /\bvacantes?\b/,
        /\bchamba\b/
      ]
    },
    {
      id: "aprender",
      pregunta: "¿Qué voy a aprender?",
      respuesta:
        "Aprenderás desarrollo de software, inglés y habilidades socioemocionales, además de recibir formación en inteligencia artificial.",
      patrones: [
        /\baprend/,
        /\bensen/,
        /\btemas?\b/,
        /\bcontenidos?\b/,
        /\bque (voy a |vamos a |se )?estudi/,
        /\bpensum\b/,
        /\bcurricul/,
        /\bplan de estudios?\b/,
        /\btecnologias\b/,
        /\blenguajes?\b/
      ]
    },
    {
      id: "ingreso",
      pregunta: "¿Cómo puedo ingresar?",
      respuesta:
        "Debes estar pendiente de las convocatorias y realizar el proceso de admisión establecido por RIWI.",
      patrones: [
        /\bingres/,
        /\binscrib/,
        /\binscripcion/,
        /\badmision/,
        /\bpostul/,
        /\baplicar\b/,
        /\bentrar\b/,
        /\bconvocatorias?\b/,
        /\brequisitos?\b/,
        /\bregistr/,
        /\bunirme\b/,
        /\bhacer parte\b/,
        /\bcomo (empiezo|comienzo)\b/,
        /\bproceso de seleccion\b/
      ]
    },
    {
      id: "que-es",
      pregunta: "¿Qué es RIWI?",
      respuesta:
        "RIWI es una organización que forma talento en desarrollo de software y conecta a sus estudiantes con oportunidades del sector tecnológico.",
      patrones: [
        /\bque es (riwi|esto|esta (institucion|organizacion|academia|empresa|entidad))\b/,
        /\bque (hace|ofrece|significa) riwi\b/,
        /\bde que (se )?trata\b/,
        /\b(quienes|que) son (ustedes|riwi)\b/,
        /\b(hablame|cuentame|explicame|informacion|mas) (de|sobre|acerca de) riwi\b/,
        /\bexplica(s|me)?\b.*\briwi\b/,
        /^riwi$/
      ]
    }
  ];

  var SALUDO = /^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos|que tal)( .*)?$/;
  var GRACIAS = /^(gracias|muchas gracias|mil gracias|ok gracias|listo gracias|perfecto gracias|genial)( .*)?$/;

  function normalizar(texto) {
    return String(texto)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\b(q|k|ke)\b/g, "que")
      .replace(/\b(riwy|riui|rwi|riwii)\b/g, "riwi")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buscarRespuesta(texto) {
    var limpio = normalizar(texto);
    if (!limpio) return null;

    for (var i = 0; i < CATEGORIAS.length; i++) {
      var categoria = CATEGORIAS[i];
      var coincide = categoria.patrones.some(function (patron) {
        return patron.test(limpio);
      });
      if (coincide) {
        return { tipo: "respuesta", id: categoria.id, texto: categoria.respuesta, fuente: FUENTE };
      }
    }

    if (SALUDO.test(limpio)) {
      return { tipo: "saludo", texto: "¡Hola! Pregúntame sobre RIWI: qué es, qué aprenderás, cómo ingresar, becas, horarios y más." };
    }
    if (GRACIAS.test(limpio)) {
      return { tipo: "saludo", texto: "¡Con gusto! Si tienes otra duda sobre el programa, aquí estoy." };
    }

    return { tipo: "desconocido", texto: MENSAJE_DESCONOCIDO };
  }

  var api = {
    CATEGORIAS: CATEGORIAS,
    MENSAJE_DESCONOCIDO: MENSAJE_DESCONOCIDO,
    normalizar: normalizar,
    buscarRespuesta: buscarRespuesta
  };

    global.RiwiFAQ = api;
})(typeof window !== "undefined" ? window : globalThis);

export {};

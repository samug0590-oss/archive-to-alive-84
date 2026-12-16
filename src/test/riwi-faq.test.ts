import { describe, expect, it } from "vitest";
import "../lib/riwi-faq";

const faq = (globalThis as unknown as { RiwiFAQ: { buscarRespuesta: (t: string) => { id?: string; tipo: string } } }).RiwiFAQ;

describe("RiwiFAQ", () => {
  it("prioriza edad sobre ingreso", () => {
    expect(faq.buscarRespuesta("¿Qué edad necesito para ingresar?").id).toBe("edad");
  });
  it("detecta becas", () => {
    expect(faq.buscarRespuesta("¿Cómo funcionan las becas?").id).toBe("gratuita");
  });
  it("responde desconocido", () => {
    expect(faq.buscarRespuesta("¿Cuál es la capital de Francia?").tipo).toBe("desconocido");
  });
});

const api = (globalThis as unknown as {
  RiwiFAQ: {
    buscarRespuesta: (t: string) => { tipo: string; texto: string; regla?: string };
    ocultarDatosPersonales: (t: string) => { texto: string; ocultos: number };
  };
}).RiwiFAQ;

describe("Ética del asistente", () => {
  it("oculta correo, teléfono, documento y nombre", () => {
    const r = api.ocultarDatosPersonales("Me llamo Ana Pérez, cc 1.023.456.789, cel 300 123 4567, ana@mail.com");
    expect(r.texto).not.toMatch(/Ana|1\.023|300 123|ana@mail/);
    expect(r.ocultos).toBe(4);
  });
  it("deriva a una persona en decisiones de alto impacto", () => {
    expect(api.buscarRespuesta("¿Me van a aceptar en RIWI?").tipo).toBe("derivar");
    expect(api.buscarRespuesta("Tengo ansiedad, ¿puedo estudiar?").tipo).toBe("derivar");
  });
  it("deriva consultas sobre el estado de admisión sin decidir", () => {
    expect(api.buscarRespuesta("¿Estoy admitido?").tipo).toBe("derivar");
    expect(api.buscarRespuesta("¿Fui aceptada en RIWI?").tipo).toBe("derivar");
  });
  it("explica la regla aplicada", () => {
    expect(api.buscarRespuesta("¿Qué voy a aprender?").regla).toMatch(/Pregunta frecuente/);
  });
  it("responde igual sin importar quién pregunta", () => {
    const a = api.buscarRespuesta("Soy mujer de 40 años, ¿necesito saber programar?").texto;
    const b = api.buscarRespuesta("Soy hombre de 20 años, ¿necesito saber programar?").texto;
    expect(a).toBe(b);
  });
});

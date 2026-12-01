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

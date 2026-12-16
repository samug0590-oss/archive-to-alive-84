import { describe, expect, it } from "vitest";
import { elegirPorDefecto, esModeloGratis, filtrarCatalogo } from "@/lib/riwi-ia.server";

const base = {
  id: "acme/modelo:free",
  name: "Acme (free)",
  pricing: { prompt: "0", completion: "0" },
  architecture: { inputModalities: ["text"], outputModalities: ["text"] },
  endpoints: ["/api/v1/chat/completions"],
};

describe("Solo modelos gratuitos", () => {
  it("acepta un modelo :free con precios cero", () => {
    expect(esModeloGratis(base)).toBe(true);
  });
  it("rechaza un modelo de pago", () => {
    expect(esModeloGratis({ ...base, pricing: { prompt: "0.000001", completion: "0" } })).toBe(false);
    expect(esModeloGratis({ ...base, pricing: { prompt: "0", completion: "0.0001" } })).toBe(false);
    expect(esModeloGratis({ ...base, pricing: { prompt: "0", completion: "0", image: "0.01" } })).toBe(false);
  });
  it("rechaza ids sin sufijo :free, alias ~ y salidas no textuales", () => {
    expect(esModeloGratis({ ...base, id: "acme/modelo" })).toBe(false);
    expect(esModeloGratis({ ...base, id: "~acme/modelo-latest:free" })).toBe(false);
    expect(esModeloGratis({ ...base, architecture: { outputModalities: ["text", "image"] } })).toBe(false);
    expect(esModeloGratis({ ...base, architecture: { inputModalities: ["image"], outputModalities: ["text"] } })).toBe(false);
    expect(esModeloGratis({ ...base, endpoints: ["/api/v1/completions"] })).toBe(false);
  });
  it("elige Recursive Flint free como modelo por defecto", () => {
    const modelos = filtrarCatalogo([
      base,
      { ...base, id: "recursive/flint-v1.1:free", name: "Recursive: Flint 1.1 (free)" },
      { ...base, id: "~recursive/flint-latest:free", name: "Flint Latest (free)" },
      { ...base, id: "acme/de-pago", pricing: { prompt: "1", completion: "1" } },
    ]);
    expect(modelos.map((m) => m.id)).toEqual(["recursive/flint-v1.1:free", "acme/modelo:free"]);
    expect(elegirPorDefecto(modelos)).toBe("recursive/flint-v1.1:free");
  });
  it("sin Flint disponible, usa el primer modelo gratuito y nunca uno de pago", () => {
    const modelos = filtrarCatalogo([base, { ...base, id: "acme/de-pago", pricing: { prompt: "1", completion: "1" } }]);
    expect(elegirPorDefecto(modelos)).toBe("acme/modelo:free");
    expect(elegirPorDefecto([])).toBeNull();
  });
});

import { formatPrice, parsePriceToCents, parseSizes } from "./format";

describe("formatPrice", () => {
  it("transforma centavos em reais no formato brasileiro", () => {
    expect(formatPrice(18990)).toBe("R$ 189,90");
    expect(formatPrice(100000)).toBe("R$ 1.000,00");
  });
});

describe("parsePriceToCents", () => {
  it.each([
    ["149,90", 14990],
    ["R$ 1.249,90", 124990],
    ["89.9", 8990],
    ["50", 5000],
  ])("%s vira %i centavos", (input, cents) => {
    expect(parsePriceToCents(input)).toBe(cents);
  });

  it("recusa vazio, zero e texto", () => {
    expect(parsePriceToCents("")).toBeNull();
    expect(parsePriceToCents("0")).toBeNull();
    expect(parsePriceToCents("abc")).toBeNull();
  });
});

describe("parseSizes", () => {
  it("lê a lista de tamanhos e estoques", () => {
    expect(parseSizes("p:3, M:5,G:0")).toEqual([
      { size: "P", stock: 3 },
      { size: "M", stock: 5 },
      { size: "G", stock: 0 },
    ]);
  });

  it("explica o erro quando a linha não segue o formato", () => {
    expect(() => parseSizes("M5")).toThrow('Não entendi "M5"');
  });

  it("não aceita tamanho repetido nem lista vazia", () => {
    expect(() => parseSizes("M:1, m:2")).toThrow("aparece duas vezes");
    expect(() => parseSizes("  ")).toThrow("pelo menos um tamanho");
  });
});

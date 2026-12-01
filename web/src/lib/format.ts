const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** A API manda centavos (inteiro); só o front transforma em texto. */
export function formatPrice(cents: number): string {
  return brl.format(cents / 100).replace(/ /g, " ");
}

/** "R$ 189,90" ou "189,90" ou "189.9" -> 18990. Devolve null se não for um valor válido. */
export function parsePriceToCents(input: string): number | null {
  const clean = input.replace(/[^\d,.]/g, "");
  if (!clean) return null;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100);
}

/** "P:3, M:5, G:0" -> [{size:"P",stock:3}, ...]. Linhas inválidas viram erro. */
export function parseSizes(input: string): { size: string; stock: number }[] {
  const parts = input.split(/[,\n;]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) throw new Error("Informe pelo menos um tamanho, como P:3, M:5.");
  const seen = new Set<string>();
  return parts.map((part) => {
    const m = /^([A-Za-z0-9]{1,10})\s*:\s*(\d{1,4})$/.exec(part);
    if (!m) throw new Error(`Não entendi "${part}". Use TAMANHO:QUANTIDADE, como M:5.`);
    const size = m[1].toUpperCase();
    if (seen.has(size)) throw new Error(`O tamanho ${size} aparece duas vezes.`);
    seen.add(size);
    return { size, stock: Number(m[2]) };
  });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

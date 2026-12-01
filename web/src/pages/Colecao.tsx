import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { GarmentArt } from "../components/GarmentArt";
import { ProductCard } from "../components/ProductCard";
import { api } from "../lib/api";
import { CATEGORIES, type Product } from "../lib/types";

const SIZES = ["P", "M", "G", "GG", "38", "40", "42", "44", "U"];
const PRICES = [
  { value: "", label: "Qualquer preço" },
  { value: "10000", label: "Até R$ 100" },
  { value: "20000", label: "Até R$ 200" },
  { value: "30000", label: "Até R$ 300" },
];

export function Colecao() {
  // os filtros moram na URL: dá para mandar o link de "camisas até R$ 200" para alguém
  const [params, setParams] = useSearchParams();
  const category = params.get("categoria") ?? "";
  const size = params.get("tamanho") ?? "";
  const maxPrice = params.get("ate") ?? "";
  const sort = params.get("ordem") ?? "";

  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    api
      .products({ category, size, maxPriceCents: maxPrice ? Number(maxPrice) : undefined, sort })
      .then((p) => !cancelled && setProducts(p))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [category, size, maxPrice, sort]);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const hasFilters = Boolean(category || size || maxPrice || sort);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Coleção Oficina · Verão 2027</p>
            <h1>
              Bem cortado,
              <br />
              <span>mal-comportado.</span>
            </h1>
            <p className="lead">
              Alfaiataria que aguenta o dia inteiro. Tecido pesado, corte reto, bigode bordado onde ninguém espera.
            </p>
            <a href="#colecao" className="btn">
              Ver a coleção
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-tile t1">
              <GarmentArt type="jacket" main="#E0752D" detail="#4B2A1D" />
            </div>
            <div className="hero-tile t2">
              <GarmentArt type="cap" main="#A8241C" detail="#F5DDB2" />
            </div>
            <div className="hero-tile t3">
              <GarmentArt type="shirt" main="#F5DDB2" detail="#4B2A1D" />
            </div>
          </div>
        </div>
      </section>

      <section id="colecao" className="wrap section">
        <div className="section-head">
          <h2>A coleção</h2>
          <p className="muted">{products ? `${products.length} ${products.length === 1 ? "peça" : "peças"}` : ""}</p>
        </div>

        <div className="filters" role="group" aria-label="Filtros">
          <div className="chips" role="radiogroup" aria-label="Categoria">
            <button role="radio" aria-checked={!category} className="chip" onClick={() => setFilter("categoria", "")}>
              Tudo
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                role="radio"
                aria-checked={category === c.value}
                className="chip"
                onClick={() => setFilter("categoria", c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="selects">
            <label>
              <span>Tamanho</span>
              <select id="f-tamanho" value={size} onChange={(e) => setFilter("tamanho", e.target.value)}>
                <option value="">Todos</option>
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s === "U" ? "Único" : s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Preço</span>
              <select id="f-preco" value={maxPrice} onChange={(e) => setFilter("ate", e.target.value)}>
                {PRICES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Ordem</span>
              <select id="f-ordem" value={sort} onChange={(e) => setFilter("ordem", e.target.value)}>
                <option value="">Novidades</option>
                <option value="preco-asc">Menor preço</option>
                <option value="preco-desc">Maior preço</option>
              </select>
            </label>
            {hasFilters ? (
              <button className="linklike" onClick={() => setParams({}, { replace: true })}>
                Limpar filtros
              </button>
            ) : null}
          </div>
        </div>

        {error ? <p className="alert">{error}</p> : null}
        {!products && !error ? <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="card skeleton" />)}</div> : null}
        {products && products.length === 0 ? (
          <p className="empty">Nenhuma peça com esses filtros. Tente outro tamanho ou limpe os filtros.</p>
        ) : null}
        {products && products.length > 0 ? (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : null}
      </section>
    </>
  );
}

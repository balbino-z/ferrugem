import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { api } from "../lib/api";
import { usePhotos } from "../lib/photos";
import { CATEGORIES, type Product } from "../lib/types";

const SIZES = ["P", "M", "G", "GG", "38", "40", "42", "44", "U"];
const PRICES = [
  { value: "", label: "Qualquer preço" },
  { value: "15000", label: "Até R$ 150" },
  { value: "25000", label: "Até R$ 250" },
  { value: "40000", label: "Até R$ 400" },
];

function Hero({ photo }: { photo?: string }) {
  return (
    <section className={`hero ${photo ? "hero-photo" : "hero-poster"}`} aria-label="Coleção Oficina">
      {photo ? <img src={photo} alt="Modelos vestindo a Coleção Oficina diante de uma porta de oficina enferrujada" className="hero-img" /> : (
        <div className="poster" aria-hidden="true">
          <span className="poster-word">FERRU</span>
          <span className="poster-word poster-word-2">GEM</span>
          <svg className="grain" width="100%" height="100%">
            <filter id="grao"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" /></filter>
            <rect width="100%" height="100%" filter="url(#grao)" />
          </svg>
        </div>
      )}
      <div className="hero-copy wrap">
        <p className="eyebrow">Coleção Oficina · 2027</p>
        <h1>Bem cortado, <span>mal-comportado.</span></h1>
        <a href="#colecao" className="btn">Ver a coleção</a>
      </div>
    </section>
  );
}

export function Colecao() {
  // os filtros moram na URL: dá para mandar o link de "calças até R$ 250" para alguém
  const [params, setParams] = useSearchParams();
  const category = params.get("categoria") ?? "";
  const size = params.get("tamanho") ?? "";
  const maxPrice = params.get("ate") ?? "";
  const sort = params.get("ordem") ?? "";
  const photos = usePhotos();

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
  const look = photos.campanha.slice(1, 4);

  return (
    <>
      <Hero photo={photos.hero ?? photos.campanha[0]} />

      <section id="colecao" className="wrap section">
        <div className="section-head">
          <h2>{CATEGORIES.find((c) => c.value === category)?.label ?? "Coleção Oficina"}</h2>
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
                  <option key={s} value={s}>{s === "U" ? "Único" : s}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Preço</span>
              <select id="f-preco" value={maxPrice} onChange={(e) => setFilter("ate", e.target.value)}>
                {PRICES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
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
              <button className="linklike" onClick={() => setParams({}, { replace: true })}>Limpar filtros</button>
            ) : null}
          </div>
        </div>

        {error ? <p className="alert">{error}</p> : null}
        {!products && !error ? (
          <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="card skeleton" />)}</div>
        ) : null}
        {products && products.length === 0 ? (
          <p className="empty">Nenhuma peça com esses filtros. Tente outro tamanho ou limpe os filtros.</p>
        ) : null}
        {products && products.length > 0 ? (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} photos={photos.produtos[p.slug]} />
            ))}
          </div>
        ) : null}
      </section>

      {look.length === 3 ? (
        <section className="lookbook" aria-label="Lookbook">
          <div className="wrap lookbook-inner">
            <div className="lookbook-copy">
              <p className="eyebrow">Lookbook</p>
              <h2>Feita para a rua, cortada como alfaiataria.</h2>
              <p className="muted">Lona pesada, lã fria, rebite de cobre e o bigode bordado onde ninguém espera.</p>
            </div>
            {look.map((src, i) => (
              <img key={src} src={src} alt={`Lookbook da Coleção Oficina, foto ${i + 1}`} loading="lazy" className={`look look-${i + 1}`} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

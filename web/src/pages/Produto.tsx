import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { GarmentArt } from "../components/GarmentArt";
import { api, ApiError } from "../lib/api";
import { formatPrice } from "../lib/format";
import { usePhotos } from "../lib/photos";
import { useSession } from "../lib/session";
import { CATEGORIES, type Product } from "../lib/types";

const PHOTO_LABELS = ["Frente", "Costas", "Detalhe", "Vestida", "Na rua"];

export function Produto() {
  const { slug = "" } = useParams();
  const { user, setCart } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const photos = usePhotos().produtos[slug] ?? [];
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<{ kind: "ok" | "erro"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setProduct(null);
    setError(null);
    setVariantId(null);
    setStatus(null);
    setActive(0);
    api
      .product(slug)
      .then((p) => {
        setProduct(p);
        if (p.variants.length === 1 && p.variants[0].available) setVariantId(p.variants[0].id);
      })
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="wrap section narrow">
        <h1>Peça não encontrada</h1>
        <p className="lead">{error}</p>
        <Link to="/" className="btn">Voltar para a coleção</Link>
      </div>
    );
  }
  if (!product) return <div className="wrap section"><div className="skeleton-block" /></div>;

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const category = CATEGORIES.find((c) => c.value === product.category)?.label ?? product.category;
  const current = photos[Math.min(active, photos.length - 1)];

  async function add() {
    if (!user) {
      navigate(`/entrar?volta=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (!variant) {
      setStatus({ kind: "erro", text: "Escolha um tamanho." });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      setCart(await api.addToCart(variant.id, qty));
      setStatus({ kind: "ok", text: `${product!.name} (${variant.size}) está na sacola.` });
    } catch (e) {
      setStatus({ kind: "erro", text: e instanceof ApiError ? e.message : "Não deu para adicionar." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap section">
      <nav aria-label="Caminho" className="crumbs">
        <Link to="/">Início</Link> · <Link to={`/?categoria=${product.category}`}>{category}</Link> · <span>{product.name}</span>
      </nav>
      <div className="product">
        <div className="gallery">
          <div className="gallery-main">
            {current ? (
              <img src={current} alt={`${product.name}: ${PHOTO_LABELS[active] ?? "foto"}`} />
            ) : (
              <GarmentArt type={product.artType} main={product.colorMain} detail={product.colorDetail} title={product.name} />
            )}
            {product.soldOut ? <span className="badge">Esgotado</span> : null}
          </div>
          {photos.length > 1 ? (
            <div className="thumbs" role="tablist" aria-label="Fotos da peça">
              {photos.map((src, i) => (
                <button key={src} role="tab" aria-selected={i === active} aria-label={PHOTO_LABELS[i] ?? `Foto ${i + 1}`} onClick={() => setActive(i)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.priceCents)}</p>

          <fieldset className="sizes-pick">
            <legend>Tamanho</legend>
            <div className="size-row">
              {product.variants.map((v) => (
                <label key={v.id} className={`size ${!v.available ? "off" : ""}`}>
                  <input
                    type="radio"
                    name="tamanho"
                    value={v.id}
                    disabled={!v.available}
                    checked={variantId === v.id}
                    onChange={() => {
                      setVariantId(v.id);
                      setQty(1);
                      setStatus(null);
                    }}
                  />
                  <span>{v.size === "U" ? "Único" : v.size}</span>
                </label>
              ))}
            </div>
            {variant && variant.stock <= 2 ? <p className="hint">Últimas {variant.stock} peças neste tamanho.</p> : null}
          </fieldset>

          <div className="buy-row">
            <label className="qty">
              <span>Qtd.</span>
              <select id="qtd" value={qty} onChange={(e) => setQty(Number(e.target.value))} disabled={!variant}>
                {Array.from({ length: Math.min(variant?.stock ?? 1, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <button className="btn grow" onClick={add} disabled={busy || product.soldOut}>
              {product.soldOut ? "Esgotado" : busy ? "Adicionando…" : "Comprar"}
            </button>
          </div>
          <p role="status" className={status ? `msg msg-${status.kind}` : "msg"}>
            {status?.text}
            {status?.kind === "ok" ? <> · <Link to="/sacola">Ver sacola</Link></> : null}
          </p>

          <div className="desc">
            <p><strong>Peça limitada com modelagem própria.</strong></p>
            <p>{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

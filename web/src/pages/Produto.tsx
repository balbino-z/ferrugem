import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { backdropFor, GarmentArt } from "../components/GarmentArt";
import { api, ApiError } from "../lib/api";
import { formatPrice } from "../lib/format";
import { useSession } from "../lib/session";
import { CATEGORIES, type Product } from "../lib/types";

export function Produto() {
  const { slug = "" } = useParams();
  const { user, setCart } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<{ kind: "ok" | "erro"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setProduct(null);
    setError(null);
    setVariantId(null);
    setStatus(null);
    api
      .product(slug)
      .then((p) => {
        setProduct(p);
        const onlyOne = p.variants.filter((v) => v.available);
        if (onlyOne.length === 1 && p.variants.length === 1) setVariantId(onlyOne[0].id);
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
  if (!product) return <div className="wrap section"><div className="product skeleton-block" /></div>;

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const category = CATEGORIES.find((c) => c.value === product.category)?.label ?? product.category;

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
        <Link to="/">Coleção</Link> / <Link to={`/?categoria=${product.category}`}>{category}</Link>
      </nav>
      <div className="product">
        <div className="product-art" style={{ background: backdropFor(product.colorMain, product.colorDetail) }}>
          <GarmentArt type={product.artType} main={product.colorMain} detail={product.colorDetail} title={product.name} />
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.priceCents)}</p>
          <p className="desc">{product.description}</p>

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
              <span>Quantidade</span>
              <select id="qtd" value={qty} onChange={(e) => setQty(Number(e.target.value))} disabled={!variant}>
                {Array.from({ length: Math.min(variant?.stock ?? 1, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <button className="btn" onClick={add} disabled={busy || product.soldOut}>
              {product.soldOut ? "Esgotado" : busy ? "Adicionando…" : "Pôr na sacola"}
            </button>
          </div>
          <p role="status" className={status ? `msg msg-${status.kind}` : "msg"}>
            {status?.text}
            {status?.kind === "ok" ? <> · <Link to="/sacola">Ver sacola</Link></> : null}
          </p>
        </div>
      </div>
    </div>
  );
}

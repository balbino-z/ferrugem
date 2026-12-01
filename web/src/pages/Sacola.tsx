import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { backdropFor, GarmentArt } from "../components/GarmentArt";
import { api, ApiError } from "../lib/api";
import { formatPrice } from "../lib/format";
import { usePhotos } from "../lib/photos";
import { useSession } from "../lib/session";

export function Sacola() {
  const { user, cart, setCart, ready } = useSession();
  const photos = usePhotos();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) return null;
  if (!user) {
    return (
      <div className="wrap section narrow">
        <h1>Sua sacola</h1>
        <p className="lead">Entre na sua conta para montar a sacola.</p>
        <Link className="btn" to="/entrar?volta=/sacola">Entrar</Link>
      </div>
    );
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Algo deu errado.");
    } finally {
      setBusy(false);
    }
  }

  const items = cart?.items ?? [];

  return (
    <div className="wrap section">
      <h1>Sua sacola</h1>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      {items.length === 0 ? (
        <div className="empty">
          <p>A sacola está vazia.</p>
          <Link className="btn" to="/">Ver a coleção</Link>
        </div>
      ) : (
        <div className="bag-layout">
          <ul className="lines">
            {items.map((l) => (
              <li key={l.id} className="line">
                <Link to={`/p/${l.slug}`} className="line-art" style={{ background: backdropFor(l.colorMain, l.colorDetail) }}>
                  {photos.produtos[l.slug]?.[0] ? (
                    <img src={photos.produtos[l.slug][0]} alt={l.name} />
                  ) : (
                    <GarmentArt type={l.artType} main={l.colorMain} detail={l.colorDetail} title={l.name} />
                  )}
                </Link>
                <div className="line-info">
                  <h3><Link to={`/p/${l.slug}`}>{l.name}</Link></h3>
                  <p className="muted">Tamanho {l.size === "U" ? "único" : l.size} · {formatPrice(l.unitPriceCents)}</p>
                  <div className="line-actions">
                    <label>
                      <span className="sr-only">Quantidade de {l.name}</span>
                      <select
                        id={`qtd-${l.id}`}
                        value={l.quantity}
                        disabled={busy}
                        onChange={(e) => run(async () => setCart(await api.updateCartItem(l.id, Number(e.target.value))))}
                      >
                        {Array.from({ length: Math.max(1, Math.min(l.stock, 10)) }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <button className="linklike" disabled={busy} onClick={() => run(async () => setCart(await api.removeCartItem(l.id)))}>
                      Remover
                    </button>
                  </div>
                </div>
                <p className="line-total">{formatPrice(l.subtotalCents)}</p>
              </li>
            ))}
          </ul>
          <aside className="summary">
            <h2>Resumo</h2>
            <dl>
              <div><dt>Peças</dt><dd>{cart?.itemCount}</dd></div>
              <div><dt>Frete</dt><dd>Grátis</dd></div>
              <div className="total"><dt>Total</dt><dd>{formatPrice(cart?.totalCents ?? 0)}</dd></div>
            </dl>
            <button
              className="btn full"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const order = await api.checkout();
                  setCart({ items: [], itemCount: 0, totalCents: 0 });
                  navigate(`/pedidos?novo=${order.id}`);
                })
              }
            >
              {busy ? "Finalizando…" : "Finalizar pedido"}
            </button>
            <p className="muted small">Pagamento simulado: nenhum valor é cobrado.</p>
          </aside>
        </div>
      )}
    </div>
  );
}

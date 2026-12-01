import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { backdropFor, GarmentArt } from "../components/GarmentArt";
import { api, ApiError } from "../lib/api";
import { formatPrice, parsePriceToCents, parseSizes } from "../lib/format";
import { useSession } from "../lib/session";
import { ART_TYPES, CATEGORIES, type ArtType, type Order, type Product } from "../lib/types";
import { OrderList } from "./Pedidos";

const PALETTE = [
  { hex: "#F5DDB2", name: "Creme" },
  { hex: "#4B2A1D", name: "Café" },
  { hex: "#A8241C", name: "Vermelho" },
  { hex: "#E0752D", name: "Laranja" },
];

function StockInput({ variantId, size, stock, onSaved }: { variantId: number; size: string; stock: number; onSaved: (p: Product) => void }) {
  const [value, setValue] = useState(String(stock));
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  useEffect(() => setValue(String(stock)), [stock]);

  async function save() {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0 || n === stock) {
      setValue(String(stock));
      return;
    }
    setState("saving");
    try {
      onSaved(await api.admin.setStock(variantId, n));
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <label className={`stock ${state}`}>
      <span>{size}</span>
      <input
        id={`estoque-${variantId}`}
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        onBlur={save}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        aria-label={`Estoque do tamanho ${size}`}
      />
    </label>
  );
}

function NewProductForm({ onCreated }: { onCreated: (p: Product) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("camisetas");
  const [price, setPrice] = useState("");
  const [artType, setArtType] = useState<ArtType>("tee");
  const [colorMain, setColorMain] = useState("#4B2A1D");
  const [colorDetail, setColorDetail] = useState("#E0752D");
  const [sizes, setSizes] = useState("P:5, M:5, G:5, GG:3");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const priceCents = parsePriceToCents(price);
    if (!priceCents) return setError("Preço inválido. Use, por exemplo, 149,90.");
    let parsed;
    try {
      parsed = parseSizes(sizes);
    } catch (err) {
      return setError((err as Error).message);
    }
    setBusy(true);
    try {
      const created = await api.admin.create({ name, description, category, priceCents, artType, colorMain, colorDetail, active: true, sizes: parsed });
      onCreated(created);
      setName("");
      setDescription("");
      setPrice("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível criar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form new-product" onSubmit={submit}>
      <div className="np-preview" style={{ background: backdropFor(colorMain, colorDetail) }}>
        <GarmentArt type={artType} main={colorMain} detail={colorDetail} title="Prévia da peça" />
      </div>
      <div className="np-fields">
        <label><span>Nome</span><input id="np-nome" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label><span>Descrição</span><textarea id="np-desc" required maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <div className="row">
          <label><span>Categoria</span>
            <select id="np-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>
          <label><span>Preço (R$)</span><input id="np-preco" required inputMode="decimal" placeholder="149,90" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
        </div>
        <div className="row">
          <label><span>Desenho</span>
            <select id="np-arte" value={artType} onChange={(e) => setArtType(e.target.value as ArtType)}>
              {ART_TYPES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </label>
          <label><span>Tamanhos e estoque</span><input id="np-tam" value={sizes} onChange={(e) => setSizes(e.target.value)} /></label>
        </div>
        <div className="row">
          {[["Cor principal", colorMain, setColorMain], ["Cor de detalhe", colorDetail, setColorDetail]].map(([label, value, set]) => (
            <fieldset key={label as string} className="swatches">
              <legend>{label as string}</legend>
              {PALETTE.map((c) => (
                <label key={c.hex} className="swatch" style={{ background: c.hex }} title={c.name}>
                  <input type="radio" name={label as string} checked={value === c.hex} onChange={() => (set as (v: string) => void)(c.hex)} />
                  <span className="sr-only">{c.name}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        <button className="btn" disabled={busy}>{busy ? "Criando…" : "Criar peça"}</button>
      </div>
    </form>
  );
}

export function Admin() {
  const { user, ready } = useSession();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<"estoque" | "nova" | "pedidos">("estoque");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    api.admin.products().then(setProducts).catch((e: Error) => setError(e.message));
    api.admin.orders().then(setOrders).catch((e: Error) => setError(e.message));
  }, [user]);

  if (!ready) return null;
  if (!user) return <Navigate to="/entrar?volta=/admin" replace />;
  if (user.role !== "ADMIN") return <div className="wrap section"><h1>Área restrita</h1><p className="lead">Só administradores entram aqui.</p></div>;

  const replace = (p: Product) => setProducts((list) => (list ?? []).map((x) => (x.id === p.id ? p : x)));
  const totalStock = (products ?? []).reduce((a, p) => a + p.variants.reduce((b, v) => b + v.stock, 0), 0);
  const revenue = (orders ?? []).reduce((a, o) => a + o.totalCents, 0);

  async function toggle(p: Product) {
    try {
      const { name, description, category, priceCents, artType, colorMain, colorDetail } = p;
      replace(await api.admin.update(p.id, { name, description, category, priceCents, artType, colorMain, colorDetail, active: !p.active }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Não foi possível salvar.");
    }
  }

  return (
    <div className="wrap section">
      <h1>Painel da loja</h1>
      <div className="stats">
        <div><span>Peças no catálogo</span><strong>{products?.length ?? "–"}</strong></div>
        <div><span>Unidades em estoque</span><strong>{products ? totalStock : "–"}</strong></div>
        <div><span>Pedidos</span><strong>{orders?.length ?? "–"}</strong></div>
        <div><span>Vendido (simulado)</span><strong>{orders ? formatPrice(revenue) : "–"}</strong></div>
      </div>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <div className="tabs" role="tablist" aria-label="Seções do painel">
        {(["estoque", "nova", "pedidos"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className="chip" onClick={() => setTab(t)}>
            {t === "estoque" ? "Estoque" : t === "nova" ? "Nova peça" : "Pedidos"}
          </button>
        ))}
      </div>

      {tab === "estoque" && products ? (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Peça</th><th>Preço</th><th>Estoque por tamanho</th><th>Na loja</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={p.active ? "" : "inactive"}>
                  <td>
                    <div className="mini">
                      <span className="mini-art" style={{ background: backdropFor(p.colorMain, p.colorDetail) }}>
                        <GarmentArt type={p.artType} main={p.colorMain} detail={p.colorDetail} />
                      </span>
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td className="num">{formatPrice(p.priceCents)}</td>
                  <td>
                    <div className="stock-row">
                      {p.variants.map((v) => <StockInput key={v.id} variantId={v.id} size={v.size} stock={v.stock} onSaved={replace} />)}
                    </div>
                  </td>
                  <td>
                    <button className={`switch ${p.active ? "on" : ""}`} role="switch" aria-checked={p.active} aria-label={`Mostrar ${p.name} na loja`} onClick={() => toggle(p)}>
                      <span />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">O estoque salva quando você sai do campo ou aperta Enter.</p>
        </div>
      ) : null}

      {tab === "nova" ? <NewProductForm onCreated={(p) => { setProducts((l) => [...(l ?? []), p]); setTab("estoque"); }} /> : null}

      {tab === "pedidos" && orders ? (orders.length ? <OrderList orders={orders} showCustomer /> : <p className="empty">Nenhum pedido ainda.</p>) : null}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { formatDate, formatPrice } from "../lib/format";
import { useSession } from "../lib/session";
import type { Order } from "../lib/types";

export function OrderList({ orders, showCustomer = false }: { orders: Order[]; showCustomer?: boolean }) {
  return (
    <ul className="orders">
      {orders.map((o) => (
        <li key={o.id} className="order">
          <div className="order-head">
            <h3>Pedido #{o.id}</h3>
            <span className="tag">{o.status.toLowerCase()}</span>
          </div>
          <p className="muted">
            {formatDate(o.createdAt)}
            {showCustomer && o.customerEmail ? ` · ${o.customerEmail}` : ""}
          </p>
          <ul className="order-items">
            {o.items.map((i, idx) => (
              <li key={idx}>
                {i.quantity}× {i.productName} ({i.size}) <span>{formatPrice(i.unitPriceCents * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="order-total">Total {formatPrice(o.totalCents)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Pedidos() {
  const { user, ready } = useSession();
  const [params] = useSearchParams();
  const fresh = params.get("novo");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api.myOrders().then(setOrders).catch((e: Error) => setError(e.message));
  }, [user]);

  if (!ready) return null;
  if (!user) return <Navigate to="/entrar?volta=/pedidos" replace />;

  return (
    <div className="wrap section">
      {fresh ? (
        <div className="thanks" role="status">
          <h1>Pedido #{fresh} confirmado.</h1>
          <p>Obrigado por comprar na Ferrugem. (É de mentira, mas o estoque baixou de verdade.)</p>
        </div>
      ) : (
        <h1>Seus pedidos</h1>
      )}
      {error ? <p className="alert">{error}</p> : null}
      {orders && orders.length === 0 ? (
        <div className="empty">
          <p>Você ainda não fez nenhum pedido.</p>
          <Link className="btn" to="/">Ver a coleção</Link>
        </div>
      ) : null}
      {orders && orders.length > 0 ? <OrderList orders={orders} /> : null}
    </div>
  );
}

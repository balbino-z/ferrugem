import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useSession } from "../lib/session";
import { MUSTACHE } from "./GarmentArt";

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Ferrugem, página inicial">
      <svg viewBox="-32 -14 64 28" width="40" height="18" aria-hidden="true">
        <path d={MUSTACHE} fill="currentColor" />
      </svg>
      <span>Ferrugem</span>
    </Link>
  );
}

export function Layout() {
  const { user, cart, signOut } = useSession();
  const navigate = useNavigate();
  const count = cart?.itemCount ?? 0;
  return (
    <>
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <header className="top">
        <div className="wrap top-inner">
          <Logo />
          <nav aria-label="Principal" className="top-nav">
            <NavLink to="/" end>Coleção</NavLink>
            {user ? <NavLink to="/pedidos">Pedidos</NavLink> : null}
            {user?.role === "ADMIN" ? <NavLink to="/admin">Admin</NavLink> : null}
            {user ? (
              <button
                className="linklike"
                onClick={() => {
                  signOut();
                  navigate("/");
                }}
              >
                Sair
              </button>
            ) : (
              <NavLink to="/entrar">Entrar</NavLink>
            )}
            <NavLink to="/sacola" className="bag" aria-label={`Sacola, ${count} ${count === 1 ? "peça" : "peças"}`}>
              Sacola <span className="bag-count">{count}</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="conteudo">
        <Outlet />
      </main>
      <footer className="foot">
        <div className="wrap foot-inner">
          <p>
            <strong>Ferrugem</strong> é uma marca fictícia, criada como projeto de portfólio por Vinícius Balbino. Nenhum
            pagamento é real.
          </p>
          <p>Bem cortado, mal-comportado.</p>
        </div>
      </footer>
    </>
  );
}

import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useSession } from "../lib/session";
import { MUSTACHE } from "./GarmentArt";

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Ferrugem, página inicial">
      <svg viewBox="-32 -14 64 28" width="34" height="15" aria-hidden="true">
        <path d={MUSTACHE} fill="currentColor" />
      </svg>
      <span>FERRUGEM</span>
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
      <div className="announce">Coleção Oficina · peças limitadas com modelagem própria</div>
      <header className="top">
        <div className="wrap top-inner">
          <nav aria-label="Categorias" className="top-left">
            <NavLink to="/" end>Coleção</NavLink>
            <Link to="/?categoria=jaquetas">Jaquetas</Link>
            <Link to="/?categoria=calcas">Calças</Link>
          </nav>
          <Logo />
          <nav aria-label="Conta" className="top-right">
            {user?.role === "ADMIN" ? <NavLink to="/admin">Admin</NavLink> : null}
            {user ? <NavLink to="/pedidos">Pedidos</NavLink> : null}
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
          <div className="foot-brand">
            <span className="foot-word">FERRUGEM</span>
            <p>Bem cortado, mal-comportado.</p>
          </div>
          <p className="foot-note">
            Marca fictícia criada como projeto de portfólio por Vinícius Balbino. Peças, fotos (geradas por IA) e pedidos
            são de demonstração; nenhum pagamento é real.
          </p>
        </div>
      </footer>
    </>
  );
}

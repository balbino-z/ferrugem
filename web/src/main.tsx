import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { SessionProvider } from "./lib/session";
import { Admin } from "./pages/Admin";
import { Colecao } from "./pages/Colecao";
import { Entrar } from "./pages/Entrar";
import { Pedidos } from "./pages/Pedidos";
import { Produto } from "./pages/Produto";
import { Sacola } from "./pages/Sacola";
import "./styles.css";

function NotFound() {
  return (
    <div className="wrap section narrow">
      <h1>Página não encontrada</h1>
      <p className="lead">Esse endereço não existe. A coleção continua no mesmo lugar.</p>
      <Link className="btn" to="/">Ver a coleção</Link>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Colecao />} />
            <Route path="p/:slug" element={<Produto />} />
            <Route path="sacola" element={<Sacola />} />
            <Route path="entrar" element={<Entrar mode="login" />} />
            <Route path="cadastro" element={<Entrar mode="cadastro" />} />
            <Route path="pedidos" element={<Pedidos />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
);

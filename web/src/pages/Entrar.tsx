import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useSession } from "../lib/session";

/** Login e cadastro na mesma tela; o modo vem da rota. */
export function Entrar({ mode }: { mode: "login" | "cadastro" }) {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const back = params.get("volta");
  const target = back && back.startsWith("/") && !back.startsWith("//") ? back : "/";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const s = mode === "login" ? await api.login(email, password) : await api.register(name, email, password);
      signIn(s.token, s.user);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  const other = mode === "login" ? "/cadastro" : "/entrar";
  return (
    <div className="wrap section auth">
      <h1>{mode === "login" ? "Entrar" : "Criar conta"}</h1>
      <form onSubmit={submit} className="form" noValidate={false}>
        {mode === "cadastro" ? (
          <label>
            <span>Nome</span>
            <input id="nome" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        ) : null}
        <label>
          <span>E-mail</span>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <span>Senha</span>
          <input
            id="senha"
            type="password"
            required
            minLength={mode === "cadastro" ? 8 : undefined}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {mode === "cadastro" ? <small className="muted">Pelo menos 8 caracteres.</small> : null}
        </label>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        <button className="btn full" disabled={busy}>
          {busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}
        </button>
      </form>
      <p className="muted">
        {mode === "login" ? "Primeira vez aqui? " : "Já tem conta? "}
        <Link to={`${other}${back ? `?volta=${encodeURIComponent(back)}` : ""}`}>
          {mode === "login" ? "Crie sua conta" : "Entre"}
        </Link>
      </p>
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, tokenStore } from "./api";
import type { Cart, User } from "./types";

interface Session {
  user: User | null;
  ready: boolean;
  cart: Cart | null;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  setCart: (c: Cart) => void;
  refreshCart: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

/** Guarda quem está logado e o carrinho, para o cabeçalho e as páginas lerem do mesmo lugar. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [ready, setReady] = useState(false);

  const signOut = useCallback(() => {
    tokenStore.set(null);
    setUser(null);
    setCart(null);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      setCart(await api.cart());
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) signOut();
    }
  }, [signOut]);

  useEffect(() => {
    if (!tokenStore.get()) {
      setReady(true);
      return;
    }
    api
      .me()
      .then((u) => {
        setUser(u);
        return refreshCart();
      })
      .catch(() => signOut())
      .finally(() => setReady(true));
  }, [refreshCart, signOut]);

  const signIn = useCallback(
    (token: string, u: User) => {
      tokenStore.set(token);
      setUser(u);
      void refreshCart();
    },
    [refreshCart],
  );

  const value = useMemo(
    () => ({ user, ready, cart, signIn, signOut, setCart, refreshCart }),
    [user, ready, cart, signIn, signOut, refreshCart],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession fora do SessionProvider");
  return ctx;
}

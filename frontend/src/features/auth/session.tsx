import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, configureToken } from "@/lib/api";
import type { LoginResponse, User } from "@/lib/types";
import { toast } from "sonner";
type Session = { token: string; user: User; expires: number };
const KEY = "jobpulse-session";
function initial(): Session | null {
  try {
    const s = JSON.parse(
      sessionStorage.getItem(KEY) || "null",
    ) as Session | null;
    return s && s.expires > Date.now() ? s : null;
  } catch {
    return null;
  }
}
const first = initial();
configureToken(first?.token ?? null);
const Context = createContext<{
  session: Session | null;
  signIn: (v: LoginResponse) => void;
  signOut: () => void;
} | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(first);
  const qc = useQueryClient();
  function signOut() {
    configureToken(null);
    sessionStorage.removeItem(KEY);
    setSession(null);
    qc.clear();
  }
  function signIn(v: LoginResponse) {
    qc.clear();
    const s = {
      token: v.accessToken,
      user: v.user,
      expires: Date.now() + v.expiresIn * 1000,
    };
    configureToken(s.token);
    sessionStorage.setItem(KEY, JSON.stringify(s));
    setSession(s);
  }
  useEffect(() => {
    const expire = () => {
      signOut();
      toast.info("Session expired. Sign in again.");
    };
    window.addEventListener("session-expired", expire);
    const timeout = session
      ? window.setTimeout(expire, Math.max(0, session.expires - Date.now()))
      : undefined;
    return () => {
      window.removeEventListener("session-expired", expire);
      if (timeout !== undefined) clearTimeout(timeout);
    };
  }, [session]);
  useEffect(() => {
    if (first)
      api.me().catch(() => {
        /* protected API will surface errors */
      });
  }, []);
  return (
    <Context.Provider value={{ session, signIn, signOut }}>
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const c = useContext(Context);
  if (!c) throw Error("AuthProvider missing");
  return c;
}

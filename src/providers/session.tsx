import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { api, post, setApiSession, type User } from "@/lib/api";
import { unregisterDevice } from "@/lib/notifications";

type Session = {
  user: User | null;
  loading: boolean;
  connectionError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
};
const SessionContext = createContext<Session | null>(null);
const key = "lumina.session";
const storage = {
  read: async () =>
    Platform.OS === "web"
      ? sessionStorage.getItem(key)
      : SecureStore.getItemAsync(key),
  write: async (token: string) => {
    if (Platform.OS === "web") sessionStorage.setItem(key, token);
    else await SecureStore.setItemAsync(key, token);
  },
  clear: async () => {
    if (Platform.OS === "web") sessionStorage.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  },
};
export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const signOut = useCallback(async () => {
    await unregisterDevice().catch(() => undefined);
    setApiSession(null);
    setUser(null);
    setConnectionError(null);
    await storage.clear();
  }, []);
  useEffect(() => {
    let active = true;
    void storage
      .read()
      .then(async (token) => {
        if (token) {
          setApiSession(token, () => {
            void signOut();
          });
          const current = await api<User>("auth/me");
          if (active) setUser(current);
        }
      })
      .catch(async (error) => {
        if (error instanceof Error && "status" in error && error.status === 401)
          await signOut();
        else if (active)
          setConnectionError(
            "Não foi possível recuperar sua sessão. Verifique a conexão.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [signOut, attempt]);
  async function authenticate(path: string, data: unknown) {
    const { access_token } = await post<{ access_token: string }>(path, data);
    await storage.write(access_token);
    setApiSession(access_token, () => {
      void signOut();
    });
    try {
      setUser(await api<User>("auth/me"));
    } catch (error) {
      await signOut();
      throw error;
    }
  }
  return (
    <SessionContext.Provider
      value={{
        user,
        loading,
        connectionError,
        signIn: (email, password) =>
          authenticate("auth/login", { email: email.trim(), password }),
        register: (name, email, password) =>
          authenticate("auth/register", {
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        signOut,
        retry: () => {
          setLoading(true);
          setConnectionError(null);
          setAttempt((value) => value + 1);
        },
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider ausente");
  return value;
}

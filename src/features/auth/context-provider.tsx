"use client";

import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  type GithubAuthProvider,
  type GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { toast } from "~/shared/ui/toast-manager";

import fetchApi from "~/shared/lib/api/fetch";
import { Routes } from "~/shared/lib/constants";
import { client } from "~/shared/lib/firebase/client";
import Log from "~/shared/utils/terminal-logger";

type UserContext = {
  user: User | null;
  loading: boolean;
  authenticateWith: (
    _provider: GoogleAuthProvider | GithubAuthProvider
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<UserContext>({
  authenticateWith: () => Promise.resolve(),
  loading: true,
  logout: () => Promise.resolve(),
  user: null,
});

export default function AuthContextProvider({ children }: PropsWithChildren) {
  const router = useRouter();

  const [userState, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useLayoutEffect(() => {
    const authStateChanged = async (user: User | null) => {
      const token = await user?.getIdToken();
      if (user && token) {
        setUserState(user);
        setLoading(false);
      } else {
        setUserState(null);
        setLoading(false);
      }
    };

    const unsubscribeFromAuth = onAuthStateChanged(
      client.auth,
      authStateChanged
    );

    return () => {
      unsubscribeFromAuth();
      setUserState(null);
    };
  }, []);

  const authenticateWith = useCallback(
    async (provider: GoogleAuthProvider | GithubAuthProvider) => {
      try {
        setLoading(true);
        const response = await signInWithPopup(client.auth, provider);
        const user = response.user;
        if (user) {
          const userToken = await user.getIdToken();
          await fetchApi("/users", {
            body: JSON.stringify({ token: userToken }),
            method: "POST",
          });
          toast(`You have logged in successfully.`);
          router.push(Routes.DASHBOARD);
        }
      } catch (err) {
        Log.fail(JSON.stringify(err));
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    signOut(client.auth);
    await fetchApi("/logout", { method: "POST" });
    toast("You have logged out successfully.");
    router.push(Routes.ROOT);
  }, [router]);

  const userContextValue = useMemo(
    () => ({ authenticateWith, loading, logout, user: userState }),
    [authenticateWith, loading, logout, userState]
  );

  return (
    <AuthContext.Provider value={userContextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
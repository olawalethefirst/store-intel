"use client";

import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useState,
  type ReactNode,
} from "react";
import useSWRMutation from "swr/mutation";
import {
  login,
  logout,
  refresh,
  type LoginRequest,
  type LoginResponse,
  type RefreshResponse,
} from "@/lib/api/auth";

type AuthToken = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
};

export type AuthUser = LoginResponse["data"]["user"];
export type AuthStore = LoginResponse["data"]["stores"][number];

type BootstrappingSession = {
  status: "bootstrapping";
};

type SignedOutSession = {
  status: "signedOut";
  error?: string;
};

type SigningInSession = {
  status: "signingIn";
};

type AuthenticatedSession = AuthToken & {
  status: "authenticated";
  user: AuthUser;
  stores: AuthStore[];
};

type RestoredSession = AuthToken & {
  status: "restored";
};

export type AuthSession =
  | BootstrappingSession
  | SignedOutSession
  | SigningInSession
  | AuthenticatedSession
  | RestoredSession;

type AuthContextValue = {
  session: AuthSession;
  signIn: (credentials: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
  bootstrap: () => Promise<void>;
  isSigningIn: boolean;
  isSigningOut: boolean;
  isBootstrapping: boolean;
  requestError?: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession>({
    status: "bootstrapping",
  });
  const [requestError, setRequestError] = useState<string | undefined>();

  const loginMutation = useSWRMutation(
    "auth:login",
    (_key: string, { arg }: { arg: LoginRequest }) => login(arg),
  );
  const refreshMutation = useSWRMutation("auth:refresh", () => refresh());
  const logoutMutation = useSWRMutation(
    "auth:logout",
    (_key: string, { arg }: { arg: string }) => logout(arg),
  );
  const triggerRefreshOnMount = useEffectEvent(() => refreshMutation.trigger());

  async function bootstrap() {
    setSession({ status: "bootstrapping" });
    setRequestError(undefined);

    try {
      const response = await refreshMutation.trigger();
      setSession(toRestoredSession(response));
    } catch {
      setSession({ status: "signedOut" });
    }
  }

  async function signIn(credentials: LoginRequest) {
    setSession({ status: "signingIn" });
    setRequestError(undefined);

    try {
      const response = await loginMutation.trigger(credentials);
      setSession(toAuthenticatedSession(response));
    } catch (error) {
      const message = getRequestErrorMessage(error);
      setRequestError(message);
      setSession({
        status: "signedOut",
        error: message,
      });
    }
  }

  async function signOut() {
    setRequestError(undefined);

    if ("accessToken" in session) {
      try {
        await logoutMutation.trigger(session.accessToken);
      } catch (error) {
        setRequestError(getRequestErrorMessage(error));
      }
    }

    setSession({ status: "signedOut" });
  }

  useEffect(() => {
    let isCurrent = true;

    async function bootstrapOnMount() {
      try {
        const response = await triggerRefreshOnMount();

        if (isCurrent) {
          setSession(toRestoredSession(response));
        }
      } catch {
        if (isCurrent) {
          setSession({ status: "signedOut" });
        }
      }
    }

    void bootstrapOnMount();

    return () => {
      isCurrent = false;
    };
  }, []);

  const value: AuthContextValue = {
    session,
    signIn,
    signOut,
    bootstrap,
    isSigningIn: loginMutation.isMutating || session.status === "signingIn",
    isSigningOut: logoutMutation.isMutating,
    isBootstrapping:
      refreshMutation.isMutating || session.status === "bootstrapping",
    requestError,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuthSession() {
  const context = use(AuthContext);

  if (!context) {
    throw new Error("useAuthSession must be used within AuthProvider.");
  }

  return context;
}

function toAuthenticatedSession(response: LoginResponse): AuthenticatedSession {
  return {
    status: "authenticated",
    accessToken: response.data.accessToken,
    tokenType: response.data.tokenType,
    expiresIn: response.data.expiresIn,
    user: response.data.user,
    stores: response.data.stores,
  };
}

function toRestoredSession(response: RefreshResponse): RestoredSession {
  return {
    status: "restored",
    accessToken: response.data.accessToken,
    tokenType: response.data.tokenType,
    expiresIn: response.data.expiresIn,
  };
}

function getRequestErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The request could not be completed.";
}

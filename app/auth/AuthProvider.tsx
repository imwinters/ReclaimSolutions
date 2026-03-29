import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  MsalProvider,
  useIsAuthenticated,
  useMsal,
} from "@azure/msal-react";
import {
  type AccountInfo,
  InteractionStatus,
} from "@azure/msal-browser";
import { msalConfig, loginRequest } from "./msalConfig";
import { msalInstance } from "./msal";

// ---------------------------------------------------------------------------
// Auth context
// ---------------------------------------------------------------------------

interface AuthContextValue {
  /** The currently signed-in account, or null when unauthenticated. */
  account: AccountInfo | null;
  isAuthenticated: boolean;
  /** True while MSAL is handling a redirect / in-progress interaction. */
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Access auth state and helpers from any component inside AuthProvider. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Inner provider — must be rendered inside <MsalProvider>
// ---------------------------------------------------------------------------

function AuthContextProvider({ children }: { children: ReactNode }) {
  const { instance, accounts, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  const account = accounts[0] ?? null;
  // Consider loading if:
  // 1. MSAL is actively handling an interaction (login, redirect, logout, etc.)
  // 2. We're about to interact (InteractionStatus.Startup or other states)
  const isLoading = inProgress !== InteractionStatus.None;

  const login = async () => {
    await instance.loginRedirect(loginRequest);
  };

  const logout = async () => {
    await instance.logoutRedirect({ postLogoutRedirectUri: "/" });
  };

  return (
    <AuthContext.Provider value={{ account, isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Public provider — wraps MsalProvider + AuthContextProvider
// ---------------------------------------------------------------------------

function MsalInitWrapper({ children }: { children: ReactNode }) {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Only initialize on client side
    if (typeof window === "undefined") {
      setInitialized(true);
      return;
    }

    msalInstance.initialize().then(() => {
      setInitialized(true);
    });
  }, []);

  if (!initialized) {
    return null;
  }

  return <>{children}</>;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <MsalInitWrapper>
      <MsalProvider instance={msalInstance}>
        <AuthContextProvider>{children}</AuthContextProvider>
      </MsalProvider>
    </MsalInitWrapper>
  );
}

// Re-export for convenience
export { msalInstance };


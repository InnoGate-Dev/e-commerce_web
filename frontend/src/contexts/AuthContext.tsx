import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { authService, LoginError } from "@/lib/auth/auth";
import { logoutUser } from "@/lib/auth/logout";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
  profile_image?: string;
}

interface AuthContextType {
  user: UserData | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => void;
  getUserId: () => string | null;
  updateUserData: (updates: Partial<UserData>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const restoreSession = () => {
      try {
        const session = authService.getUserSession();
        if (session) {
          setUser(session.user);
          setToken(session.token);
        }
      } catch (error) {
        console.error("Failed to restore session:", error);
        // Clear invalid session
        authService.clearUserSession();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const response = await authService.login(email, password);

      // Store session
      authService.storeUserSession(response.data.user, response.data.token);

      // Update state
      setUser(response.data.user);
      setToken(response.data.token);
    } catch (error) {
      // Re-throw the error so the component can handle it
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Call backend logout if user and token exist
      if (user?.id && token) {
        await logoutUser(user.id, token);
      }
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with local logout even if backend fails
    } finally {
      // Always clear local session
      authService.clearUserSession();

      // Clear state
      setUser(null);
      setToken(null);
    }
  };

  const refreshSession = () => {
    const session = authService.getUserSession();
    if (session) {
      setUser(session.user);
      setToken(session.token);
    } else {
      setUser(null);
      setToken(null);
    }
  };

  const getUserId = (): string | null => {
    return user?.id || null;
  };

  const updateUserData = (updates: Partial<UserData>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      // Update stored session
      if (token) {
        authService.storeUserSession(updatedUser, token);
      }
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
    refreshSession,
    getUserId,
    updateUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  console.log("useAuth called");
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

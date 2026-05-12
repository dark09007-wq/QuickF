import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi } from "../../utils/api";
import { supabase } from "../../utils/supabase/client";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";

interface User {
  name: string;
  email: string;
  type: "client" | "freelancer";
  phone?: string;
  company?: string;
}

interface StoredAccount {
  email: string;
  password: string;
  name: string;
  type: "client" | "freelancer";
  phone?: string;
  company?: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  supabaseSession: Session | null;
  login: (userData: User, token?: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  validateLogin: (email: string, password: string, userType?: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  registerAccount: (accountData: StoredAccount) => Promise<{ success: boolean; message?: string }>;
  changePassword: (email: string, currentPassword: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  refreshSession: () => Promise<void>;
  isSessionLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Multi-device sync: Use Supabase session as source of truth
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(true);

  // Restore Supabase session on app initialization
  useEffect(() => {
    console.log('[AuthContext] 🔄 Initializing session restoration...');

    const initializeSession = async () => {
      try {
        // Get current Supabase session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('[AuthContext] ✗ Session restoration error:', error);
          setIsSessionLoading(false);
          return;
        }

        if (session) {
          console.log('[AuthContext] ✓ Restored Supabase session for:', session.user.email);
          setSupabaseSession(session);
          setAccessToken(session.access_token);

          // Restore user data from session metadata or localStorage
          const savedUser = localStorage.getItem("quickfix-user-session");
          if (savedUser) {
            try {
              const parsed = JSON.parse(savedUser);
              if (parsed.email === session.user.email) {
                console.log('[AuthContext] ✓ Restored user data from localStorage');
                setUser(parsed);
              }
            } catch (e) {
              console.error('[AuthContext] ✗ Failed to parse saved user:', e);
            }
          }

          // If no saved user data, create from session
          if (!user && session.user.user_metadata) {
            const userData: User = {
              name: session.user.user_metadata.name || 'User',
              email: session.user.email!,
              type: session.user.user_metadata.userType || 'client',
              phone: session.user.user_metadata.phone,
              company: session.user.user_metadata.company,
            };
            console.log('[AuthContext] ✓ Created user data from session metadata');
            setUser(userData);
            localStorage.setItem("quickfix-user-session", JSON.stringify(userData));
          }
        } else {
          console.log('[AuthContext] No active Supabase session found');
        }
      } catch (error) {
        console.error('[AuthContext] ✗ Session initialization error:', error);
      } finally {
        setIsSessionLoading(false);
      }
    };

    initializeSession();
  }, []);

  // Listen for auth state changes (login, logout, token refresh)
  useEffect(() => {
    console.log('[AuthContext] 📡 Setting up auth state listener...');

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[AuthContext] 🔔 Auth state changed:', event);

      if (event === 'SIGNED_IN' && session) {
        console.log('[AuthContext] ✓ User signed in:', session.user.email);
        setSupabaseSession(session);
        setAccessToken(session.access_token);
      } else if (event === 'SIGNED_OUT') {
        console.log('[AuthContext] ✓ User signed out');
        setSupabaseSession(null);
        setAccessToken(null);
        setUser(null);
        localStorage.removeItem("quickfix-user-session");
        localStorage.removeItem("quickfix-auth-token");
      } else if (event === 'TOKEN_REFRESHED' && session) {
        console.log('[AuthContext] ✓ Token refreshed');
        setSupabaseSession(session);
        setAccessToken(session.access_token);
        localStorage.setItem("quickfix-auth-token", session.access_token);
      } else if (event === 'USER_UPDATED' && session) {
        console.log('[AuthContext] ✓ User updated');
        setSupabaseSession(session);
      }
    });

    return () => {
      console.log('[AuthContext] 🔌 Cleaning up auth state listener');
      subscription.unsubscribe();
    };
  }, []);

  // Refresh session manually
  const refreshSession = async () => {
    console.log('[AuthContext] 🔄 Manually refreshing session...');
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession();

      if (error) {
        console.error('[AuthContext] ✗ Session refresh error:', error);
        throw error;
      }

      if (session) {
        console.log('[AuthContext] ✓ Session refreshed successfully');
        setSupabaseSession(session);
        setAccessToken(session.access_token);
        localStorage.setItem("quickfix-auth-token", session.access_token);
      }
    } catch (error) {
      console.error('[AuthContext] ✗ Failed to refresh session:', error);
      throw error;
    }
  };

  const validateLogin = async (email: string, password: string, userType?: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    try {
      console.log('[AUTH] Attempting login:', { email, userType });

      // Use Supabase client-side auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('[AUTH] Login error:', error);
        return { success: false, message: error.message };
      }

      if (data.session && data.user) {
        console.log('[AUTH] ✓ Supabase login successful');

        // Fetch user profile from backend to get complete data
        const response = await authApi.signin({ email, password, userType });

        if (response.success && response.user) {
          const userData: User = {
            name: response.user.name,
            email: response.user.email,
            type: response.user.userType,
            phone: response.user.phone,
            company: response.user.company,
          };

          setSupabaseSession(data.session);
          setAccessToken(data.session.access_token);
          localStorage.setItem("quickfix-auth-token", data.session.access_token);

          console.log('[AUTH] ✓ Login successful for user:', userData.email);
          return { success: true, user: userData };
        }
      }

      return { success: false, message: "Login failed. Please try again." };
    } catch (error) {
      console.error("[AUTH] Login error:", error);
      const errorMessage = error instanceof Error ? error.message : "Invalid email or password.";
      return { success: false, message: errorMessage };
    }
  };

  const registerAccount = async (accountData: StoredAccount): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authApi.signup({
        email: accountData.email,
        password: accountData.password,
        name: accountData.name,
        userType: accountData.type,
      });
      
      if (response.success) {
        return { success: true };
      }
      
      return { success: false, message: "Registration failed. Please try again." };
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage = error instanceof Error ? error.message : "An account with this email already exists.";
      return { success: false, message: errorMessage };
    }
  };

  const changePassword = async (email: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> => {
    try {
      // Validate current password first
      const loginResult = await validateLogin(email, currentPassword);
      if (!loginResult.success) {
        return { success: false, message: "Incorrect current password. Please try again." };
      }

      if (!accessToken) {
        return { success: false, message: "Please log in to change your password." };
      }

      const response = await authApi.changePassword(newPassword, accessToken);
      
      if (response.success) {
        return { success: true };
      }
      
      return { success: false, message: "Failed to change password. Please try again." };
    } catch (error) {
      console.error("Change password error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to change password.";
      return { success: false, message: errorMessage };
    }
  };

  const login = (userData: User, token?: string) => {
    console.log('[AuthContext] Logging in user:', userData.email);
    setUser(userData);
    localStorage.setItem("quickfix-user-session", JSON.stringify(userData));

    if (token) {
      console.log('[AuthContext] ✓ Storing access token');
      setAccessToken(token);
      localStorage.setItem("quickfix-auth-token", token);
    }
  };

  const logout = async () => {
    console.log('[AuthContext] Logging out user:', user?.email);

    // Sign out from Supabase (syncs across all tabs/devices)
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('[AuthContext] ✗ Supabase signout error:', error);
      } else {
        console.log('[AuthContext] ✓ Signed out from Supabase');
      }
    } catch (error) {
      console.error('[AuthContext] ✗ Logout error:', error);
    }

    // Clear local state
    setUser(null);
    setAccessToken(null);
    setSupabaseSession(null);

    // Clear storage
    localStorage.removeItem("quickfix-user-session");
    localStorage.removeItem("quickfix-auth-token");

    console.log('[AuthContext] ✓ Session cleared');
  };

  const isAuthenticated = user !== null && supabaseSession !== null;

  return (
    <AuthContext.Provider value={{
      user,
      accessToken,
      supabaseSession,
      login,
      logout,
      isAuthenticated,
      validateLogin,
      registerAccount,
      changePassword,
      refreshSession,
      isSessionLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Return safe default values without warning (this shouldn't happen in normal operation)
    return {
      user: null,
      accessToken: null,
      supabaseSession: null,
      login: () => {},
      logout: async () => {},
      isAuthenticated: false,
      validateLogin: async () => ({ success: false, message: 'Auth not initialized' }),
      registerAccount: async () => ({ success: false, message: 'Auth not initialized' }),
      changePassword: async () => ({ success: false, message: 'Auth not initialized' }),
      refreshSession: async () => {},
      isSessionLoading: false
    };
  }
  return context;
}
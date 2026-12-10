// src/hooks/useAuth.jsx
import { createContext, useContext, useEffect, useState } from "react";
import {
  supabase,
  mockSupabase,
  isSupabaseConfigured,
  supabaseConfig,
} from "../lib/supabase";

const AuthContext = createContext({});

const isNetworkAuthError = (errOrMsg) => {
  const msg = (
    typeof errOrMsg === "string"
      ? errOrMsg
      : errOrMsg?.message || errOrMsg?.name || ""
  ).toLowerCase();
  return (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("fetch") ||
    msg.includes("load failed") ||
    msg.includes("authretryablefetcherror")
  );
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [supabaseReachable, setSupabaseReachable] = useState(
    isSupabaseConfigured
  );
  const [supabaseGoogleEnabled, setSupabaseGoogleEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;

        if (error) {
          console.error("Supabase getSession error:", error.message);
          setAuthError(error.message);
        }

        if (data?.session?.user) {
          setUser(data.session.user);
        } else {
          const mockRes = await mockSupabase.auth.getSession();
          if (mounted) {
            setUser(mockRes?.data?.session?.user ?? null);
          }
        }
      } catch (err) {
        if (!mounted) return;
        console.error("Auth initialization failed:", err);
        setAuthError(err?.message || "Failed to connect to auth service");
        setSupabaseReachable(false);
        const mockRes = await mockSupabase.auth.getSession();
        if (mounted) {
          setUser(mockRes?.data?.session?.user ?? null);
        }
      } finally {
        if (mounted) setLoading(false);
      }

      if (isSupabaseConfigured) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        try {
          const res = await fetch(`${supabaseConfig.url}/auth/v1/settings`, {
            headers: { apikey: supabaseConfig.anonKey },
            signal: controller.signal,
          });
          if (!mounted) return;
          if (!res.ok) {
            console.warn(
              `⚠️ Supabase auth returned ${res.status}. Using local fallback mode.`
            );
            setSupabaseReachable(false);
            setSupabaseGoogleEnabled(false);
          } else {
            const settings = await res.json().catch(() => ({}));
            if (mounted) {
              setSupabaseReachable(true);
              setSupabaseGoogleEnabled(Boolean(settings?.external?.google));
            }
          }
        } catch (err) {
          if (mounted) {
            console.warn(
              "⚠️ Supabase unreachable (project may be paused). Switching to local fallback mode.",
              err?.message
            );
            setSupabaseReachable(false);
            setSupabaseGoogleEnabled(false);
          }
        } finally {
          clearTimeout(timer);
        }
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setUser(session.user);
      } else {
        mockSupabase.auth.getSession().then((mockRes) => {
          if (mounted) setUser(mockRes?.data?.session?.user ?? null);
        });
      }
      setLoading(false);
    });

    const {
      data: { subscription: mockSub },
    } = mockSupabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
      mockSub?.unsubscribe();
    };
  }, []);

  const useLocalFallback = !isSupabaseConfigured || !supabaseReachable;
  const useSupabaseGoogle =
    isSupabaseConfigured && supabaseReachable && supabaseGoogleEnabled;

  const signInWithEmail = async (email, password) => {
    if (useLocalFallback) {
      return mockSupabase.auth.signInWithPassword({ email, password });
    }
    try {
      const res = await supabase.auth.signInWithPassword({ email, password });
      if (res?.error && isNetworkAuthError(res.error)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.signInWithPassword({ email, password });
      }
      return res;
    } catch (err) {
      if (isNetworkAuthError(err)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.signInWithPassword({ email, password });
      }
      return { data: { user: null, session: null }, error: err };
    }
  };

  const signUpWithEmail = async (email, password, metadata = {}) => {
    if (useLocalFallback) {
      return mockSupabase.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
    }
    try {
      const res = await supabase.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
      if (res?.error && isNetworkAuthError(res.error)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.signUp({
          email,
          password,
          options: { data: metadata },
        });
      }
      return res;
    } catch (err) {
      if (isNetworkAuthError(err)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.signUp({
          email,
          password,
          options: { data: metadata },
        });
      }
      return { data: { user: null, session: null }, error: err };
    }
  };

  const signInWithGoogle = async (googleUser) => {
    if (googleUser) {
      if (!localStorage.getItem("userProfile")) {
        const profileData = {
          name: googleUser.name || googleUser.email?.split("@")[0] || "User",
          role: "Software Engineer",
          location: "Remote",
          linkedin: "",
          bio: `Hi, I am ${googleUser.name || "a developer"}, a professional developer.`,
          skills: ["React", "Node.js", "JavaScript"],
          avatar_url: googleUser.picture || "",
        };
        localStorage.setItem("userProfile", JSON.stringify(profileData));
      }

      const res = mockSupabase.auth.setLocalOAuthUser(googleUser);
      setUser(res.data.user);
      return res;
    }

    if (!useSupabaseGoogle) {
      return mockSupabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/dashboard" },
      });
    }

    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/dashboard" },
    });
  };

  const signInAsTestUser = async () => {
    const testUser = {
      sub: "test-demo-user",
      email: "demo@referrr.app",
      name: "Demo User",
      picture: "",
    };
    if (!localStorage.getItem("userProfile")) {
      localStorage.setItem(
        "userProfile",
        JSON.stringify({
          name: "Demo User",
          role: "Software Engineer",
          location: "Bangalore, IN",
          linkedin: "linkedin.com/in/demo-user",
          bio: "Full-stack developer exploring engineering roles.",
          skills: ["React", "Node.js", "TypeScript"],
        })
      );
    }
    const res = mockSupabase.auth.setLocalOAuthUser({
      ...testUser,
    });
    setUser(res.data.user);
    return res;
  };

  const signOut = async () => {
    localStorage.removeItem("userProfile");
    await mockSupabase.auth.signOut();
    if (isSupabaseConfigured && supabaseReachable) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore network errors on signOut
      }
    }
    setUser(null);
    return { error: null };
  };

  const sendPasswordReset = async (email) => {
    if (useLocalFallback) {
      return mockSupabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      });
    }
    try {
      const res = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      });
      if (res?.error && isNetworkAuthError(res.error)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
      }
      return res;
    } catch (err) {
      if (isNetworkAuthError(err)) {
        setSupabaseReachable(false);
        return mockSupabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
      }
      return { data: null, error: err };
    }
  };

  const updatePassword = async (newPassword) => {
    if (useLocalFallback) {
      return mockSupabase.auth.updateUser({ password: newPassword });
    }
    return supabase.auth.updateUser({ password: newPassword });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        isSupabaseConfigured: !useLocalFallback,
        useSupabaseGoogle,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInAsTestUser,
        signOut,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

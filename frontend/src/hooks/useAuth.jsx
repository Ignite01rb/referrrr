// src/hooks/useAuth.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          console.error("Supabase getSession error:", error.message);
          setAuthError(error.message);
        }
        setUser(data?.session?.user ?? null);
      })
      .catch((err) => {
        if (!mounted) return;
        console.error("Auth initialization failed:", err);
        setAuthError(err?.message || "Failed to connect to auth service");
        setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signInWithEmail = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signUpWithEmail = (email, password, metadata = {}) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });

  const signInWithGoogle = async (googleUser) => {
    if (!isSupabaseConfigured && googleUser) {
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

      if (typeof supabase.auth.setLocalOAuthUser === "function") {
        return supabase.auth.setLocalOAuthUser(googleUser);
      }
    }

    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/dashboard" },
    });
  };

  const signOut = () => {
    localStorage.removeItem("userProfile");
    return supabase.auth.signOut();
  };

  const sendPasswordReset = (email) =>
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });

  const updatePassword = (newPassword) =>
    supabase.auth.updateUser({ password: newPassword });

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        isSupabaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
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

// src/hooks/useAuth.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signInWithEmail = (email, password) =>
    supabase.auth.signInWithPassword({ email, password })

  const signUpWithEmail = (email, password) =>
    supabase.auth.signUp({ email, password })

  const signInWithGoogle = async (googleUser) => {
    if (googleUser) {
      const hasSupabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
      if (!hasSupabase) {
        const user = {
          id: googleUser.sub || "mock-google-uuid",
          email: googleUser.email,
          user_metadata: {
            full_name: googleUser.name,
            avatar_url: googleUser.picture
          }
        };
        const profileData = {
          name: googleUser.name,
          role: "Software Engineer",
          location: "Remote",
          linkedin: "",
          bio: `Hi, I am ${googleUser.name}, a professional developer.`,
          skills: ["React", "Node.js", "JavaScript"],
          avatar_url: googleUser.picture
        };
        localStorage.setItem("userProfile", JSON.stringify(profileData));
        localStorage.setItem("referrr_mock_session", JSON.stringify({ user, expires_at: Date.now() + 3600 * 1000 }));
        setUser(user);
        return { error: null };
      }
    }

    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/dashboard' }
    });
  };

  const signOut = () => {
    localStorage.removeItem("userProfile");
    return supabase.auth.signOut();
  };

  const sendPasswordReset = async (email) => {
    const hasSupabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!hasSupabase) {
      console.warn("⚠️ Resetting password in mock mode. Returning success.");
      return { error: null };
    }
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
  };

  const updatePassword = async (newPassword) => {
    const hasSupabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!hasSupabase) {
      console.warn("⚠️ Updating password in mock mode. Returning success.");
      return { error: null };
    }
    return supabase.auth.updateUser({ password: newPassword });
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, signOut, sendPasswordReset, updatePassword }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
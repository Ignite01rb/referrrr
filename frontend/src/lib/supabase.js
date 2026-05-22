// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Helper to check if credentials are valid URLs/strings
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
};

const createMockSupabase = () => {
  console.warn("⚠️ Supabase credentials missing or invalid. Running in local mock mode.");
  
  const getMockSession = () => {
    const sessionStr = localStorage.getItem("referrr_mock_session");
    return sessionStr ? JSON.parse(sessionStr) : null;
  };
  
  const setMockSession = (user) => {
    if (user) {
      const session = { user, expires_at: Date.now() + 3600 * 1000 };
      localStorage.setItem("referrr_mock_session", JSON.stringify(session));
      return { data: { session, user }, error: null };
    } else {
      localStorage.removeItem("referrr_mock_session");
      return { data: { session: null, user: null }, error: null };
    }
  };

  const listeners = new Set();

  return {
    auth: {
      getSession: async () => {
        const session = getMockSession();
        return { data: { session }, error: null };
      },
      onAuthStateChange: (callback) => {
        listeners.add(callback);
        const session = getMockSession();
        // Trigger initial state
        setTimeout(() => {
          callback("SIGNED_IN", session);
        }, 0);
        
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                listeners.delete(callback);
              }
            }
          }
        };
      },
      signInWithPassword: async ({ email, password }) => {
        const user = { 
          id: "mock-user-uuid", 
          email, 
          user_metadata: { full_name: email.split('@')[0] } 
        };
        const res = setMockSession(user);
        listeners.forEach(cb => cb("SIGNED_IN", res.data.session));
        return { data: { user, session: res.data.session }, error: null };
      },
      signUp: async ({ email, password }) => {
        const user = { 
          id: "mock-user-uuid", 
          email, 
          user_metadata: { full_name: email.split('@')[0] } 
        };
        const res = setMockSession(user);
        listeners.forEach(cb => cb("SIGNED_IN", res.data.session));
        return { data: { user, session: res.data.session }, error: null };
      },
      signInWithOAuth: async ({ provider, options }) => {
        const user = { 
          id: "mock-google-uuid", 
          email: "google.user@example.com", 
          user_metadata: { full_name: "Google User" } 
        };
        const res = setMockSession(user);
        listeners.forEach(cb => cb("SIGNED_IN", res.data.session));
        if (options?.redirectTo) {
          window.location.href = options.redirectTo;
        }
        return { data: { user, session: res.data.session }, error: null };
      },
      signOut: async () => {
        setMockSession(null);
        listeners.forEach(cb => cb("SIGNED_OUT", null));
        return { error: null };
      },
      resetPasswordForEmail: async (email, options) => {
        console.log(`[Mock Supabase] Password reset email triggered for: ${email}`, options);
        return { data: {}, error: null };
      },
      updateUser: async ({ password }) => {
        console.log(`[Mock Supabase] Password updated successfully`);
        const session = getMockSession();
        if (session && session.user) {
          return { data: { user: session.user }, error: null };
        }
        const mockUser = { id: "mock-user-uuid", email: "mock.user@example.com" };
        return { data: { user: mockUser }, error: null };
      }
    }
  };
};

export const supabase = (supabaseUrl && isValidUrl(supabaseUrl) && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockSupabase();
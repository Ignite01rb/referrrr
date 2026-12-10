// src/lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

const PLACEHOLDER_VALUES = new Set([
  "your_supabase_url_here",
  "your_supabase_anon_key_here",
]);

const isValidHttpUrl = (url) => {
  if (!url || PLACEHOLDER_VALUES.has(url)) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  isValidHttpUrl(supabaseUrl) &&
    supabaseAnonKey &&
    !PLACEHOLDER_VALUES.has(supabaseAnonKey)
);

const SESSION_KEY = "referrr_mock_session";
const USERS_KEY = "referrr_mock_users";
const RESET_EMAIL_KEY = "referrr_mock_reset_email";

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const createMockSupabase = () => {
  console.warn(
    "⚠️ Supabase credentials missing or invalid. Running in local fallback mode."
  );

  const listeners = new Set();

  const notifyListeners = (event, session) => {
    listeners.forEach((cb) => {
      try {
        cb(event, session);
      } catch (err) {
        console.error("Auth listener error:", err);
      }
    });
  };

  const getMockSession = () => {
    const session = readJson(SESSION_KEY, null);
    if (!session) return null;
    if (session.expires_at && Date.now() > session.expires_at) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  };

  const setMockSession = (user) => {
    if (user) {
      const session = {
        user,
        access_token: "mock-access-token",
        expires_at: Date.now() + 7 * 24 * 3600 * 1000,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { data: { session, user }, error: null };
    }
    localStorage.removeItem(SESSION_KEY);
    return { data: { session: null, user: null }, error: null };
  };

  const getUsers = () => readJson(USERS_KEY, []);
  const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const sanitizeUser = (record) => {
    const { password: _pw, ...user } = record;
    return user;
  };

  return {
    auth: {
      getSession: async () => {
        const session = getMockSession();
        return { data: { session }, error: null };
      },

      onAuthStateChange: (callback) => {
        listeners.add(callback);
        const session = getMockSession();
        setTimeout(() => {
          callback(session ? "SIGNED_IN" : "INITIAL_SESSION", session);
        }, 0);

        return {
          data: {
            subscription: {
              unsubscribe: () => {
                listeners.delete(callback);
              },
            },
          },
        };
      },

      signInWithPassword: async ({ email, password }) => {
        const normalizedEmail = (email || "").trim().toLowerCase();
        if (!normalizedEmail || !password) {
          return {
            data: { user: null, session: null },
            error: { message: "Email and password are required." },
          };
        }

        if (
          normalizedEmail === "demo@referrr.app" &&
          password === "demo1234"
        ) {
          const demoUser = {
            id: "test-demo-user",
            email: "demo@referrr.app",
            user_metadata: { full_name: "Demo User" },
            app_metadata: { provider: "test" },
          };
          const res = setMockSession(demoUser);
          notifyListeners("SIGNED_IN", res.data.session);
          return { data: { user: demoUser, session: res.data.session }, error: null };
        }

        const users = getUsers();
        const existing = users.find((u) => u.email === normalizedEmail);

        if (!existing) {
          return {
            data: { user: null, session: null },
            error: {
              message:
                "No account found for this email. Please create an account first.",
            },
          };
        }

        if (existing.password !== password) {
          return {
            data: { user: null, session: null },
            error: { message: "Incorrect password. Please try again." },
          };
        }

        const user = sanitizeUser(existing);
        const res = setMockSession(user);
        notifyListeners("SIGNED_IN", res.data.session);
        return { data: { user, session: res.data.session }, error: null };
      },

      signUp: async ({ email, password, options }) => {
        const normalizedEmail = (email || "").trim().toLowerCase();
        if (!normalizedEmail || !password) {
          return {
            data: { user: null, session: null },
            error: { message: "Email and password are required." },
          };
        }
        if (password.length < 6) {
          return {
            data: { user: null, session: null },
            error: { message: "Password must be at least 6 characters." },
          };
        }

        const users = getUsers();
        if (users.some((u) => u.email === normalizedEmail)) {
          return {
            data: { user: null, session: null },
            error: {
              message:
                "An account with this email already exists. Please sign in.",
            },
          };
        }

        const fullName =
          options?.data?.full_name?.trim() || normalizedEmail.split("@")[0];
        const newRecord = {
          id: `local-${Date.now()}`,
          email: normalizedEmail,
          password,
          user_metadata: {
            ...(options?.data || {}),
            full_name: fullName,
          },
          app_metadata: { provider: "email" },
        };

        saveUsers([...users, newRecord]);
        const user = sanitizeUser(newRecord);
        const res = setMockSession(user);
        notifyListeners("SIGNED_IN", res.data.session);
        return { data: { user, session: res.data.session }, error: null };
      },

      signInWithOAuth: async ({ options } = {}) => {
        const user = {
          id: "local-google-user",
          email: "google.user@example.com",
          user_metadata: { full_name: "Google User" },
          app_metadata: { provider: "google" },
        };
        const res = setMockSession(user);
        notifyListeners("SIGNED_IN", res.data.session);
        if (options?.redirectTo && typeof window !== "undefined") {
          window.history.replaceState({}, "", "/dashboard");
        }
        return { data: { user, session: res.data.session }, error: null };
      },

      setLocalOAuthUser: (googleUser) => {
        const user = {
          id: googleUser.sub || `google-${Date.now()}`,
          email: googleUser.email,
          user_metadata: {
            full_name: googleUser.name || googleUser.email?.split("@")[0],
            avatar_url: googleUser.picture || "",
          },
          app_metadata: { provider: "google" },
        };
        const res = setMockSession(user);
        notifyListeners("SIGNED_IN", res.data.session);
        return { data: { user, session: res.data.session }, error: null };
      },

      signOut: async () => {
        setMockSession(null);
        notifyListeners("SIGNED_OUT", null);
        return { error: null };
      },

      resetPasswordForEmail: async (email) => {
        const normalizedEmail = (email || "").trim().toLowerCase();
        const users = getUsers();
        const existing = users.find((u) => u.email === normalizedEmail);
        if (!existing) {
          return {
            data: null,
            error: {
              message: "No local account found with that email address.",
            },
          };
        }
        localStorage.setItem(RESET_EMAIL_KEY, normalizedEmail);
        return { data: {}, error: null };
      },

      updateUser: async ({ password }) => {
        const session = getMockSession();
        const targetEmail =
          session?.user?.email || localStorage.getItem(RESET_EMAIL_KEY);

        if (!targetEmail) {
          return {
            data: null,
            error: {
              message: "No active recovery session. Request a reset link first.",
            },
          };
        }

        const users = getUsers();
        const idx = users.findIndex((u) => u.email === targetEmail);
        if (idx === -1) {
          return {
            data: null,
            error: { message: "Account not found." },
          };
        }

        users[idx] = { ...users[idx], password };
        saveUsers(users);
        localStorage.removeItem(RESET_EMAIL_KEY);

        const updatedUser = sanitizeUser(users[idx]);
        if (session) {
          setMockSession(updatedUser);
        }
        return { data: { user: updatedUser }, error: null };
      },
    },
  };
};

export const supabaseConfig = {
  url: supabaseUrl || "",
  anonKey: supabaseAnonKey || "",
};

export const mockSupabase = createMockSupabase();

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : mockSupabase;

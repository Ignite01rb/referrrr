// src/hooks/useGoogleAuth.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "./useAuth";

export function useGoogleAuth(setError) {
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signInWithGoogle, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();

  const startLocalGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        const res = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch Google profile");
        const googleUser = await res.json();

        const { error } = await signInWithGoogle(googleUser);
        if (error) {
          setError(error.message);
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (err) {
        setError(err.message || "Google login failed");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: (err) => {
      const detail =
        err?.error_description || err?.error || "Google login failed or was cancelled.";
      setError(
        `${detail} (Make sure this localhost origin is allowed in Google OAuth or use Email sign-in.)`
      );
      setGoogleLoading(false);
    },
    onNonOAuthError: () => {
      setGoogleLoading(false);
    },
  });

  const handleGoogleClick = () => {
    setError("");
    setGoogleLoading(true);

    if (isSupabaseConfigured) {
      signInWithGoogle()
        .then((res) => {
          if (res?.error) {
            setError(res.error.message);
            setGoogleLoading(false);
          }
        })
        .catch((err) => {
          setError(err.message || "OAuth redirect failed");
          setGoogleLoading(false);
        });
      return;
    }

    startLocalGoogleLogin();
  };

  return { googleLoading, handleGoogleClick };
}

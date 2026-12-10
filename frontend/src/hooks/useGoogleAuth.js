// src/hooks/useGoogleAuth.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "./useAuth";

export function useGoogleAuth(setError) {
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signInWithGoogle, useSupabaseGoogle } = useAuth();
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
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const detail =
        err?.error_description ||
        err?.error ||
        "Google OAuth login failed or was cancelled.";
      setError(
        `${detail} Make sure "${origin}" is added to Authorized JavaScript origins in Google Cloud Console (or sign in with Email).`
      );
      setGoogleLoading(false);
    },
    onNonOAuthError: (err) => {
      if (err?.type === "popup_failed_to_open") {
        setError("Google popup was blocked by the browser. Please allow popups and try again.");
      }
      setGoogleLoading(false);
    },
  });

  const handleGoogleClick = () => {
    setError("");
    setGoogleLoading(true);

    if (useSupabaseGoogle) {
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

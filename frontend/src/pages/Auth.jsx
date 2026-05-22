import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { login, register } from "../services/api";
import { motion } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // 🔥 MODE FROM URL
  useEffect(() => {
    if (location.pathname === "/register") {
      setMode("register");
    } else {
      setMode("login");
    }
  }, [location.pathname]);

  // 🔥 PASSWORD STRENGTH
  const getStrength = () => {
    if (password.length > 8) return "bg-green-500";
    if (password.length > 5) return "bg-yellow-500";
    return "bg-red-500";
  };

  // 🔥 SUBMIT
  const handleSubmit = async () => {
    setError("");

    if (!email.includes("@")) {
      return setError("Invalid email ❗");
    }

    if (password.length < 6) {
      return setError("Password must be at least 6 characters ❗");
    }

    if (mode === "register" && !name) {
      return setError("Enter your name ❗");
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const res = await login({ email, password });

        console.log("LOGIN RESPONSE 👉", res);

        if (!res?.token && !res?.accessToken) {
          throw new Error("Login failed ❌ No token received");
        }

        localStorage.setItem("token", res.token || res.accessToken);
        localStorage.setItem("user", JSON.stringify(res.user));

        navigate("/dashboard");
      } else {
        const res = await register({ name, email, password });

        console.log("REGISTER RESPONSE 👉", res);

        // 👉 register ke baad login karne bol
        setMode("login");
        setError("Account created ✅ Please login");
      }
    } catch (err) {
      console.log("ERROR 👉", err);

      const msg =
        err?.error ||
        err?.message ||
        "Server error ⚠️";

      setError(msg);
    }

    setLoading(false);
  };

  // 🔥 GOOGLE LOGIN
  const handleGoogle = async (res) => {
  const user = jwtDecode(res.credential);

  const response = await fetch("http://localhost:5000/google-login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: user.name,
      email: user.email,
    }),
  });

  const data = await response.json();

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  navigate("/dashboard");
};

  return (
    <div className="h-screen grid md:grid-cols-2 bg-[#020617] text-white">

      {/* LEFT */}
      <div className="hidden md:flex flex-col justify-center px-16 relative">
        <div className="absolute w-[350px] h-[350px] bg-purple-600/20 blur-[120px] top-10 left-10"></div>
        <div className="absolute w-[200px] h-[200px] bg-indigo-600/20 blur-[100px] bottom-10 right-10"></div>

        <h1 className="text-4xl font-bold mb-4 leading-tight">
          Crack Referrals <br />
          <span className="text-purple-400">10x Faster 🚀</span>
        </h1>

        <p className="text-gray-400 max-w-sm mb-6">
          AI-powered platform to generate high-converting outreach messages.
        </p>
      </div>

      {/* RIGHT */}
      <div className="flex items-center justify-center">

        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-[380px] p-8 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-xl"
        >

          <h2 className="text-2xl font-bold mb-6 text-center">
            {mode === "login" ? "Login 🚀" : "Create Account ✨"}
          </h2>

          <div className="space-y-4">

            {mode === "register" && (
              <input
                placeholder="Full Name"
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-black/40 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            )}

            <input
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-black/40 rounded-lg focus:ring-2 focus:ring-purple-500"
            />

            <div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 bg-black/40 rounded-lg focus:ring-2 focus:ring-purple-500"
                />

                <span
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-3 cursor-pointer"
                >
                  {showPass ? "🙈" : "👁️"}
                </span>
              </div>

              <div className="h-1 mt-2 bg-white/10 rounded">
                <div
                  className={`h-1 ${getStrength()} transition-all`}
                  style={{ width: `${Math.min(password.length * 10, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm mt-3 text-center">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="mt-6 w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl hover:scale-105 disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>

          <div className="flex items-center gap-2 my-4 text-gray-400 text-sm">
            <div className="flex-1 h-[1px] bg-white/10"></div>
            OR
            <div className="flex-1 h-[1px] bg-white/10"></div>
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogle}
              onError={() => setError("Google login failed ❌")}
            />
          </div>

          <p className="text-center mt-5 text-sm text-gray-400">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <span
              onClick={() =>
                setMode(mode === "login" ? "register" : "login")
              }
              className="text-purple-400 cursor-pointer"
            >
              {mode === "login" ? "Create Account" : "Login"}
            </span>
          </p>

        </motion.div>
      </div>
    </div>
  );
}
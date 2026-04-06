import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import bgImg from "../assets/bgImg.jpg";

export default function AquaLogin() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await login(email, password, remember);
      if (!result.success) {
        setError(result.error || "Login failed");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-screen">

      {/* FULL BACKGROUND IMAGE */}
      <img
        src={bgImg}
        alt="background"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* CONTENT */}
      <div className="relative z-10 flex items-center justify-end h-full px-60">

        {/* LOGIN FORM */}
        <form
          onSubmit={handleLogin}
          className="w-[360px] bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-1">
            Aqua Login
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Please enter your details
          </p>

          {error && (
            <p className="text-red-500 text-sm mb-3">{error}</p>
          )}

          {/* USERNAME */}
          <div className="mb-4">
            <label className="text-sm text-gray-600">Username</label>
            <input
              type="email"
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="Jonathan_Reichert07"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3 relative">
            <label className="text-sm text-gray-600">Password</label>
            <input
              type={showPass ? "text" : "password"}
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />

            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-9 text-xs text-gray-500"
            >
              {showPass ? "Hide" : "Show"}
            </button>
          </div>

          {/* FORGOT PASSWORD */}
          <div className="text-right mb-5">
            <a
              href="/forgot-password"
              className="text-sm text-gray-500 hover:underline"
            >
              Forgot password?
            </a>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-gray-800 hover:bg-gray-900 transition text-white"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>

          {/* REGISTER */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Are you new?{" "}
            <a href="/register" className="underline">
              Create an Account
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
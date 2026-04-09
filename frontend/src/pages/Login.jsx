import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import bgImg from "../images/waterfall2.png";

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
    <div className="w-full h-screen flex items-center justify-center bg-[#F5F9FC] px-6">
      {/* MAIN CARD */}
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl overflow-hidden flex shadow-xl border border-[#D7E8F2]">

        {/* LEFT PANEL */}
        <div className="w-1/2 flex flex-col justify-center px-16">

          {/* BRAND */}
          <p className="text-sm text-[#4A9DBD] mb-10">AquaTrack</p>

          {/* HEADING */}
          <div className="mb-10">
            <h1 className="text-3xl font-semibold text-[#0D2D44] mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-[#5D7486]">
              Please enter your details to sign in
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-4 text-sm text-[#DC2626]">
              {error}
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleLogin} className="flex flex-col gap-6">

            {/* EMAIL */}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

            {/* PASSWORD */}
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent pr-12 text-[#0D2D44]"
              />

              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-[#4A9DBD]"
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>

            {/* REMEMBER + FORGOT */}
            <div className="flex items-center justify-between text-sm text-[#5D7486]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                />
                Remember me
              </label>

              <a href="/forgot-password" className="hover:underline">
                Forgot password?
              </a>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 mt-2 rounded-lg bg-[#0D2D44] text-white text-sm font-medium hover:bg-[#1A4A6B] transition"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>

            {/* DIVIDER */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[#D7E8F2]" />
              <span className="text-xs text-[#8AA4B6]">or</span>
              <div className="flex-1 h-px bg-[#D7E8F2]" />
            </div>

            {/* GOOGLE */}
            <button
              type="button"
              className="w-full py-3 border border-[#CFE0EB] rounded-lg flex items-center justify-center gap-2 text-sm text-[#2E5470] hover:bg-[#F3FAFF] transition"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Sign in with Google
            </button>
          </form>

          {/* SIGN UP */}
          <p className="text-sm text-[#8AA4B6] mt-8 text-center">
            Don’t have an account?{" "}
            <a href="/register" className="text-[#0D2D44] font-medium">
              Sign up
            </a>
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-1/2 bg-[#EDF6FB] flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#DAEEF8]/60 via-[#EDF6FB] to-[#C8E8F5]/40" />
          <img
            src={bgImg}
            alt="visual"
            className="w-[80%] object-contain relative z-10"
          />
        </div>
      </div>
    </div>
  );
}
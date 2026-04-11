import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import bgImg from "../images/waterfall2.png";

export default function AquaRegister() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const passwordRules = [
    { label: "At least 8 characters", test: (value) => value.length >= 8 },
    { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
    { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
    { label: "One number", test: (value) => /\d/.test(value) },
    { label: "One special character", test: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) },
  ];

  const passwordRuleResults = passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const isPasswordStrong = passwordRuleResults.every((rule) => rule.passed);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (!isPasswordStrong) {
      setError("Password does not meet the strength requirements");
      setIsLoading(false);
      return;
    }

    try {
      const res = await authAPI.register({ name, email, password });
      console.log("User registered:", res.data);
      sessionStorage.setItem("pendingVerificationEmail", email);
      navigate(`/verify-email?email=${encodeURIComponent(email)}`, {
        state: { email },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Something went wrong",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F5F9FC] px-6">
      {/* MAIN CARD */}
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl overflow-hidden flex shadow-xl border border-[#D7E8F2]">
        {/* LEFT PANEL */}
        <div className="w-1/2 flex flex-col justify-start px-16 py-10 overflow-y-auto">
         
          {/* HEADING */}
          <div className="mb-10">
            <h1 className="text-3xl font-semibold text-[#0D2D44] mb-2">
              Create account
            </h1>
            <p className="text-sm text-[#5D7486]">
              Please enter your details to get started
            </p>
          </div>

          {/* ERROR */}
          {error && <div className="mb-4 text-sm text-[#DC2626]">{error}</div>}

          {/* FORM */}
          <form onSubmit={handleRegister} className="flex flex-col gap-6">
            {/* FULL NAME */}
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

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

            {password.length > 0 && (
              <div className="space-y-2 rounded-lg border border-[#D7E8F2] bg-[#F8FCFF] p-3 text-xs text-[#2E5470]">
                <p className="font-semibold text-[#0D2D44]">Password strength requirements</p>
                <ul className="space-y-1">
                  {passwordRuleResults.map((rule) => (
                    <li key={rule.label} className={rule.passed ? "text-[#16A34A]" : "text-[#B45309]"}>
                      {rule.passed ? "✓" : "•"} {rule.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* CONFIRM PASSWORD */}
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                required
                className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent pr-12 text-[#0D2D44]"
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-[#4A9DBD]"
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>

            {confirmPassword.length > 0 && (
              <p
                className="text-xs"
                style={{
                  color: password === confirmPassword ? "#16A34A" : "#DC2626",
                }}
              >
                {password === confirmPassword
                  ? "Passwords match"
                  : "Passwords do not match"}
              </p>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              disabled={isLoading || !isPasswordStrong}
              className="w-full py-3 mt-2 rounded-lg bg-[#0D2D44] text-white text-sm font-medium hover:bg-[#1A4A6B] transition"
            >
              {isLoading ? "Creating account..." : "Sign up"}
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
              Sign up with Google
            </button>
          </form>

          {/* SIGN IN */}
          <p className="text-sm text-[#8AA4B6] mt-8 text-center">
            Already have an account?{" "}
            <a href="/login" className="text-[#0D2D44] font-medium">
              Sign in
            </a>
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-1/2 bg-[#EDF6FB] flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#DAEEF8]/60 via-[#EDF6FB] to-[#C8E8F5]/40" />
          <img src={bgImg} alt="visual" className="w-[80%] object-contain relative z-10" />
        </div>
      </div>

    </div>
  );
}

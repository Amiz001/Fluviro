import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import bgImg from "../images/waterfall2.png";
import { authAPI } from "../services/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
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
    passed: rule.test(newPassword),
  }));
  const isPasswordStrong = passwordRuleResults.every((rule) => rule.passed);

  useEffect(() => {
    setEmail(searchParams.get("email") || "");
    setCode(searchParams.get("code") || "");
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isPasswordStrong) {
      setError("Password does not meet the strength requirements");
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.resetPassword({ email, code, newPassword });
      setMessage("Password reset successfully");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F5F9FC] px-6">
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl overflow-hidden flex shadow-xl border border-[#D7E8F2]">
        <div className="w-1/2 flex flex-col justify-center px-16 overflow-y-auto">
          <p className="text-sm text-[#4A9DBD] mb-10">AquaTrack</p>
          <div className="mb-10">
            <h1 className="text-3xl font-semibold text-[#0D2D44] mb-2">Reset password</h1>
            <p className="text-sm text-[#5D7486]">Set a new password for your account</p>
          </div>

          {error && <div className="mb-4 text-sm text-[#DC2626]">{error}</div>}
          {message && <div className="mb-4 text-sm text-[#16A34A]">{message}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />
            <input
              type="text"
              placeholder="Reset code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

            {newPassword.length > 0 && (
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

            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

            <button
              type="submit"
              disabled={isLoading || !isPasswordStrong}
              className="w-full py-3 mt-2 rounded-lg bg-[#0D2D44] text-white text-sm font-medium hover:bg-[#1A4A6B] transition"
            >
              {isLoading ? "Resetting..." : "Reset password"}
            </button>
          </form>
        </div>

        <div className="w-1/2 bg-[#EDF6FB] flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#DAEEF8]/60 via-[#EDF6FB] to-[#C8E8F5]/40" />
          <img src={bgImg} alt="visual" className="w-[80%] object-contain relative z-10" />
        </div>
      </div>
    </div>
  );
}
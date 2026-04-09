import { useEffect, useState } from "react";
import axios from "axios";
import bgImg from "../images/waterfall2.png";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { userAPI } from "../services/api.js";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const emailFromRegister =
    location.state?.email ||
    searchParams.get("email") ||
    sessionStorage.getItem("pendingVerificationEmail") ||
    "";

  const [email, setEmail] = useState(emailFromRegister);
  const [code, setCode] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (emailFromRegister) {
      setEmail(emailFromRegister);
    }
  }, [emailFromRegister]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      await userAPI.verifyEmail({ email, code });

      setMessage("Email verified successfully 🎉");
      sessionStorage.removeItem("pendingVerificationEmail");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await userAPI.resendVerificationCode({ email });
      setMessage("Verification code resent 📩");
    } catch (err) {
      setError("Failed to resend code");
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F5F9FC] px-6">
      <div className="w-full max-w-6xl h-[90vh] bg-white rounded-2xl overflow-hidden flex shadow-xl border border-[#D7E8F2]">
        {/* LEFT PANEL */}
        <div className="w-1/2 flex flex-col justify-center px-16 overflow-y-auto">
          {/* BRAND */}
          <p className="text-sm text-[#4A9DBD] mb-10">AquaTrack</p>

          {/* HEADING */}
          <div className="mb-10">
            <h1 className="text-3xl font-semibold text-[#0D2D44] mb-2">
              Verify email
            </h1>
            <p className="text-sm text-[#5D7486]">
              Enter the code sent to your email
            </p>
          </div>

          {/* ERROR */}
          {error && <div className="mb-4 text-sm text-[#DC2626]">{error}</div>}

          {/* SUCCESS */}
          {message && (
            <div className="mb-4 text-sm text-[#16A34A]">{message}</div>
          )}

          {/* FORM */}
          <form onSubmit={handleVerify} className="flex flex-col gap-6">
            {/* EMAIL */}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              autoComplete="email"
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

            {/* CODE */}
            <input
              type="text"
              placeholder="Enter 6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isLoading}
              required
              className="w-full py-3 text-sm border-b border-[#CFE0EB] outline-none focus:border-[#4A9DBD] bg-transparent text-[#0D2D44]"
            />

            {/* VERIFY BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 mt-2 rounded-lg bg-[#0D2D44] text-white text-sm font-medium hover:bg-[#1A4A6B] transition"
            >
              {isLoading ? "Verifying..." : "Verify Email"}
            </button>

            {/* RESEND */}
            <button
              type="button"
              onClick={handleResend}
              disabled={isLoading}
              className="w-full py-3 border border-[#CFE0EB] rounded-lg text-sm text-[#2E5470] hover:bg-[#F3FAFF] transition"
            >
              Resend code
            </button>
          </form>

          {/* FOOTER */}
          <p className="text-sm text-[#8AA4B6] mt-8 text-center">
            Back to{" "}
            <a href="/" className="text-[#0D2D44] font-medium">
              Sign in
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
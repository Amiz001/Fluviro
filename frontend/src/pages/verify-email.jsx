import { useState } from "react";
import axios from "axios";
import bgImg from "../images/bgImg.jpeg"
import { useLocation, useNavigate } from "react-router-dom";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromRegister = location.state?.email || "";

  const [email, setEmail] = useState(emailFromRegister);
  const [code, setCode] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/users/verify-email",
        { email, code }
      );

      setMessage("Email verified successfully 🎉");

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await axios.post("http://localhost:5000/api/users/resend-code", {
        email,
      });
      setMessage("Verification code resent 📩");
    } catch {
      setError("Failed to resend code");
    }
  };

  return (
    <div className="relative w-full h-screen">

      {/* BACKGROUND */}
      <img
        src={bgImg}
        alt="background"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* CONTENT */}
      <div className="relative z-10 flex items-center justify-end h-full pr-60">

        {/* FORM */}
        <form
          onSubmit={handleVerify}
          className="w-[360px] bg-white/90 rounded-2xl p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-1">
            Verify Email
          </h2>

          <p className="text-sm text-gray-500 mb-6">
            Enter the code sent to your email
          </p>

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-sm mb-3">{error}</p>
          )}

          {/* SUCCESS */}
          {message && (
            <p className="text-green-500 text-sm mb-3">{message}</p>
          )}

          {/* EMAIL */}
          <div className="mb-4">
            <label className="text-sm text-gray-600">Email</label>
            <input
              type="email"
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {/* CODE */}
          <div className="mb-5">
            <label className="text-sm text-gray-600">Verification Code</label>
            <input
              type="text"
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="Enter 6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {/* VERIFY BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-gray-800 hover:bg-gray-900 transition text-white"
          >
            {isLoading ? "Verifying..." : "Verify Email"}
          </button>

          {/* RESEND */}
          <button
            type="button"
            onClick={handleResend}
            className="w-full mt-3 text-sm text-gray-600 hover:underline"
          >
            Resend code
          </button>

          {/* FOOTER */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Back to{" "}
            <a href="/" className="underline">
              Sign in
            </a>
          </p>

        </form>
      </div>
    </div>
  );
}
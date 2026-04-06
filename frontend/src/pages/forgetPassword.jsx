import { useState } from "react";
import bgImg from "../assets/bgImg.jpg";

export default function ForgetPassword() {

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      await new Promise((res) => setTimeout(res, 1500));
      setMessage("Password reset link sent to your email");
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
      <div className="relative z-10 flex items-center justify-end h-full pr-60">

        {/* FORM */}
        <form
          onSubmit={handleReset}
          className="w-[360px] bg-white/90 rounded-2xl p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-1">
            Forgot Password
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Enter your email to reset your password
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
          <div className="mb-5">
            <label className="text-sm text-gray-600">Email</label>
            <input
              type="email"
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-gray-800 hover:bg-gray-900 transition text-white"
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
          </button>

          {/* FOOTER */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Remember your password?{" "}
            <a href="/" className="underline">
              Sign in
            </a>
          </p>

        </form>
      </div>
    </div>
  );
}
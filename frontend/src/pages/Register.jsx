import { useState } from "react";
import { authAPI } from "../services/api";
import bgImg from "../assets/bgImg.jpg";

export default function AquaRegister() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const res = await authAPI.register({
        name,
        email,
        password,
      });

      console.log("User registered:", res.data);
      window.location.href = "/verify-email";

    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Something went wrong"
      );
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

        {/* REGISTER FORM */}
        <form
          onSubmit={handleRegister}
          className="w-[360px] bg-white/90 rounded-2xl p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-1">
            Create Account
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Sign up to get started
          </p>

          {error && (
            <p className="text-red-500 text-sm mb-3">{error}</p>
          )}

          {/* NAME */}
          <div className="mb-4">
            <label className="text-sm text-gray-600">Full Name</label>
            <input
              type="text"
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-4">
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

          {/* CONFIRM PASSWORD */}
          <div className="mb-3 relative">
            <label className="text-sm text-gray-600">Confirm Password</label>
            <input
              type={showConfirm ? "text" : "password"}
              className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 outline-none focus:ring-2 focus:ring-gray-300"
              placeholder="********"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-9 text-xs text-gray-500"
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-gray-800 hover:bg-gray-900 transition text-white"
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>

          {/* FOOTER */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <a href="/" className="underline">
              Sign in
            </a>
          </p>

        </form>
      </div>
    </div>
  );
}
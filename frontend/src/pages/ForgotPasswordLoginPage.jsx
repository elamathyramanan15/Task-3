import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Footer from "../components/Footer";

export default function ForgotPasswordLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = location.state?.user;

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // If no user data, redirect back to find page
  if (!user) {
    navigate("/forgot-password", { replace: true });
    return null;
  }

  const handleLogin = () => {
    setError("");
    if (password === user.password) {
      navigate("/dashboard");
    } else {
      setError(
        "Sorry, your password was incorrect. Please double-check your password."
      );
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="w-full max-w-[560px] mx-auto pt-12 px-8 flex flex-col items-center flex-1">
        {/* Back arrow */}
        <button
          onClick={() =>
            navigate("/forgot-password/verify", { state: { user } })
          }
          className="text-gray-700 text-xl cursor-pointer mb-6 self-start hover:text-gray-900 transition-colors"
        >
          ←
        </button>

        {/* Avatar */}
        <div className="relative w-32 h-32 mx-auto mb-4">
          <img
            src={user.avatar}
            alt={user.username}
            className="w-32 h-32 rounded-full object-cover border-2 border-gray-200"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div
            className="w-32 h-32 rounded-full border-2 border-gray-200 bg-gray-200 items-center justify-center text-gray-500 text-3xl font-semibold hidden"
            style={{ display: "none" }}
          >
            {getInitials(user.fullName)}
          </div>
        </div>

        {/* Username */}
        <p className="text-lg font-semibold text-gray-900 text-center mb-8">
          {user.username}
        </p>

        {/* Password input */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          className="w-full h-14 rounded-2xl border border-gray-300 px-5 text-base focus:outline-none focus:border-gray-400 mb-4"
        />

        {/* Log In button */}
        <button
          onClick={handleLogin}
          className="w-full h-14 rounded-full bg-blue-600 text-white font-semibold mt-2 cursor-pointer hover:bg-blue-700 transition-colors"
        >
          Log In
        </button>

        {/* Error */}
        {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

        {/* Forgot password link */}
        <button
          onClick={() => navigate("/forgot-password")}
          className="w-full h-14 rounded-full border border-gray-300 bg-white text-gray-800 font-semibold mt-3 cursor-pointer hover:bg-gray-50 transition-colors"
        >
          Forgot password?
        </button>
      </div>

      <Footer />
    </div>
  );
}
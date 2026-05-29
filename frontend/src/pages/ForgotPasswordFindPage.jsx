import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";

import Footer from "../components/Footer";
import { auth } from "../firebase.js";
import { validateEmail } from "../utils/validation.js";

export default function ForgotPasswordFindPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleContinue = async () => {
    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();

    const emailError = validateEmail(cleanEmail);

    if (emailError) {
      setError(emailError);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail);

      setSuccess(
        "Password reset link sent successfully to your email."
      );
    } catch (error) {
      console.log(error);

      if (error.code === "auth/user-not-found") {
        setError("No account found with this email.");
      } else if (error.code === "auth/invalid-email") {
        setError("Invalid email address.");
      } else {
        setError(error.message);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleContinue();
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="w-full max-w-[560px] mx-auto pt-12 px-8 flex flex-col flex-1">

        <button
          onClick={() => navigate("/")}
          className="text-gray-700 text-xl cursor-pointer mb-8 self-start hover:text-gray-900 transition-colors"
        >
          ←
        </button>

        <h1 className="font-semibold text-2xl text-gray-900 mb-2">
          Find your account
        </h1>

        <p className="text-sm text-gray-600 mb-4">
          Enter your registered email address.
        </p>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);

            if (error) setError("");
            if (success) setSuccess("");
          }}
          onKeyDown={handleKeyDown}
          className="w-full h-14 rounded-2xl border-2 border-blue-500 px-5 text-base focus:outline-none mb-2"
        />

        <p className="text-xs text-gray-500 leading-relaxed mb-6">
          A password reset link will be sent to your email.
        </p>

        <button
          onClick={handleContinue}
          className="w-full h-14 rounded-full bg-blue-600 text-white font-semibold text-base cursor-pointer hover:bg-blue-700 transition-colors"
        >
          Send Reset Link
        </button>

        {error && (
          <p className="text-red-500 text-sm mt-3">
            {error}
          </p>
        )}

        {success && (
          <p className="text-green-600 text-sm mt-3">
            {success}
          </p>
        )}
      </div>

      <Footer />
    </div>
  );
}
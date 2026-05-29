import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaFacebook } from "react-icons/fa";
import { signInWithEmailAndPassword } from "firebase/auth";

import InputField from "../components/InputField";
import PrimaryButton from "../components/PrimaryButton";
import instagramLogo from "../assets/instagram-logo.jpg";
import metaLogo from "../assets/meta.jpg";
import { auth } from "../firebase.js";
import { validateEmail } from "../utils/validation.js";

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    const newErrors = {};

    const emailError = validateEmail(email);

    if (emailError) newErrors.email = emailError;
    if (!password) newErrors.password = "Password is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length !== 0) return;

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("token", userCredential.user.accessToken);

      navigate("/app/feed");
    } catch (error) {
      console.log("Login error:", error.code, error.message);

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        setErrors({
          email: "Invalid email or password",
          password: "Invalid email or password",
        });
      } else if (error.code === "auth/invalid-email") {
        setErrors({ email: "Invalid email address" });
      } else {
        alert(error.code + " - " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex w-full">
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center relative border-r border-gray-200 p-8">
        <div className="max-w-md w-full relative">
          <div className="mb-12">
            <img src={instagramLogo} alt="Instagram Logo" className="h-14 object-contain" />
          </div>

          <h1 className="text-4xl font-semibold leading-tight mb-8">
            See everyday moments from <br />
            your{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">
              close friends
            </span>
            .
          </h1>

          <div className="relative h-64 mt-12">
            <div className="absolute top-0 left-0 w-40 h-56 bg-purple-200 rounded-xl border-4 border-white shadow-lg -rotate-6 z-10 flex items-center justify-center">
              <span className="text-4xl">📸</span>
            </div>
            <div className="absolute top-4 left-24 w-40 h-56 bg-blue-200 rounded-xl border-4 border-white shadow-lg rotate-3 z-20 flex items-center justify-center">
              <span className="text-4xl">✨</span>
            </div>
            <div className="absolute top-12 left-48 w-40 h-56 bg-yellow-200 rounded-xl border-4 border-white shadow-lg rotate-12 z-30 flex items-center justify-center">
              <span className="text-4xl">🍕</span>
            </div>
            <div className="absolute top-2 left-44 text-3xl z-40 animate-bounce">❤️</div>
            <div className="absolute bottom-4 left-10 text-3xl z-40">⭐</div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-[400px]">
          <div className="flex justify-center mb-8">
            <img src={instagramLogo} alt="Instagram" className="h-12 object-contain" />
          </div>

          <form className="space-y-3" onSubmit={handleLogin}>
            <InputField
              placeholder="Mobile number, username or email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: "" }));
              }}
              error={errors.email}
            />

            <InputField
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: "" }));
              }}
              error={errors.password}
            />

            <div className="pt-1">
              <PrimaryButton type="submit" variant="primaryLight">
                {loading ? "Logging in..." : "Log in"}
              </PrimaryButton>
            </div>
          </form>

          <div className="text-center mt-4 mb-4">
            <p
              onClick={() => navigate("/forgot-password")}
              className="text-sm text-blue-900 font-medium cursor-pointer hover:text-blue-700"
            >
              Forgot password?
            </p>
          </div>

          <div className="flex items-center my-6">
            <hr className="flex-grow border-gray-300" />
            <span className="px-4 text-sm font-semibold text-gray-500">OR</span>
            <hr className="flex-grow border-gray-300" />
          </div>

          <PrimaryButton variant="secondary" className="mb-2 text-[#385185] border-gray-300 font-semibold hover:bg-gray-50">
            <FaFacebook className="text-[#385185] text-xl" />
            Log in with Facebook
          </PrimaryButton>

          <Link to="/signup" className="block mt-4">
            <PrimaryButton variant="outline">Create new account</PrimaryButton>
          </Link>

          <div className="mt-8 flex flex-col items-center justify-center text-gray-500">
            <img src={metaLogo} alt="Meta Logo" className="h-8 object-contain mb-1" />
            <span className="text-xs font-semibold">Meta</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
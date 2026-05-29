import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import PrimaryButton from "../components/PrimaryButton";
import metaLogo from "../assets/meta.jpg";

import {
  validateUsername,
  validateEmail,
  validatePassword,
  validateAge,
} from "../utils/validation.js";

const SignupPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");
  const [errors, setErrors] = useState({});

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  const handleSubmit = async () => {
    const newErrors = {};

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const usernameError = validateUsername(username);

    if (emailError) newErrors.email = emailError;
    if (passwordError) newErrors.password = passwordError;
    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (usernameError) newErrors.username = usernameError;

    let dob = "";

    if (!month || !day || !year) {
      newErrors.birthday = "Birthday is required";
    } else {
      const monthIndex = months.indexOf(month);
      const dobDate = new Date(Number(year), monthIndex, Number(day));
      const ageError = validateAge(dobDate);
      if (ageError) newErrors.birthday = ageError;

      dob = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const response = await fetch("http://127.0.0.1:5000/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            name: fullName,
            username,
            dob,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          console.log("Signup Success:", data);

          navigate("/confirm", {
            state: {
              email,
              otp: data.otp,
              redirectTo: "/app/feed",
            },
          });
        } else {
          console.log("Signup Failed:", data);
        }
      } catch (error) {
        console.error("Backend Error:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center pt-8 px-4 pb-12">
      <div className="w-full max-w-[400px] mb-8 relative">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="absolute left-0 top-0 p-2 text-xl text-gray-800 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
        >
          ←
        </button>

        <div className="flex flex-col items-center pt-2">
          <img src={metaLogo} alt="Meta Logo" className="h-8 object-contain mb-1" />
          <span className="text-sm font-semibold text-gray-800 mt-1">Meta</span>
        </div>
      </div>

      <div className="w-full max-w-[400px]">
        <div className="mb-6">
          <h1 className="font-semibold text-2xl text-gray-900">
            Get started on Instagram
          </h1>

          <p className="text-sm text-gray-500 mt-1 mb-6">
            Sign up to see photos and videos from your friends.
          </p>

          <div className="space-y-4">
            <InputField
              label="Mobile number or email"
              placeholder="Mobile number or email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              extraText={
                <span className="text-xs text-gray-500">
                  You may receive notifications from us.{" "}
                  <a href="#" className="text-blue-600 font-medium hover:underline">
                    Learn why we ask for your contact information
                  </a>
                </span>
              }
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <div>
              <label className="flex items-center text-sm font-medium text-gray-800 mb-2">
                Birthday
              </label>

              <div className="flex gap-3">
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className={`w-full h-12 px-3 text-sm rounded-xl border bg-white focus:outline-none ${
                    errors.birthday ? "border-red-400" : "border-gray-300"
                  }`}
                >
                  <option value="" disabled>
                    Month
                  </option>
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className={`w-full h-12 px-3 text-sm rounded-xl border bg-white focus:outline-none ${
                    errors.birthday ? "border-red-400" : "border-gray-300"
                  }`}
                >
                  <option value="" disabled>
                    Day
                  </option>
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={`w-full h-12 px-3 text-sm rounded-xl border bg-white focus:outline-none ${
                    errors.birthday ? "border-red-400" : "border-gray-300"
                  }`}
                >
                  <option value="" disabled>
                    Year
                  </option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1">{errors.birthday}</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <InputField
            label="Name"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
          />

          <InputField
            label="Username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={errors.username}
          />
        </div>

        <div className="mt-6 space-y-4">
          <p className="text-xs text-gray-500 leading-relaxed">
            People who use our service may have uploaded your contact information to Instagram.{" "}
            <a href="#" className="text-[#00376b] font-medium hover:underline">
              Learn more.
            </a>
          </p>

          <p className="text-xs text-gray-500 leading-relaxed">
            By tapping Submit, you agree to create an account and to Instagram&apos;s{" "}
            <a href="#" className="text-[#00376b] font-medium hover:underline">
              Terms
            </a>
            ,{" "}
            <a href="#" className="text-[#00376b] font-medium hover:underline">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="#" className="text-[#00376b] font-medium hover:underline">
              Cookies Policy
            </a>
            .
          </p>
        </div>

        <div className="mt-6">
          <PrimaryButton
            variant="primary"
            className="!bg-blue-600 hover:!bg-blue-700"
            onClick={handleSubmit}
          >
            Submit
          </PrimaryButton>

          <PrimaryButton
            variant="secondary"
            className="mt-3"
            onClick={() => navigate("/")}
          >
            I already have an account
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import SentModal from "../components/SentModal";
import Footer from "../components/Footer";

export default function ForgotPasswordVerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = location.state?.user;

  const [resetMethod, setResetMethod] = useState("password");
  const [showSentModal, setShowSentModal] = useState(false);

  // If no user data, redirect back to find page
  if (!user) {
    navigate("/forgot-password", { replace: true });
    return null;
  }

  const handleContinue = () => {
    if (resetMethod === "sms") {
      setShowSentModal(true);
    } else {
      navigate("/forgot-password/login", { state: { user } });
    }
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
          onClick={() => navigate("/forgot-password")}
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

        {/* Radio options card */}
        <div className="w-full border border-gray-200 rounded-2xl overflow-hidden">
          {/* Row 1 — SMS */}
          <div
            className="flex items-center justify-between px-5 py-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setResetMethod("sms")}
          >
            <div>
              <p className="text-base font-medium text-gray-900">
                Get link via SMS
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                {user.phoneDisplay}
              </p>
            </div>
            <input
              type="radio"
              name="resetMethod"
              value="sms"
              checked={resetMethod === "sms"}
              onChange={() => setResetMethod("sms")}
              className="accent-blue-600 w-5 h-5 cursor-pointer"
            />
          </div>

          {/* Row 2 — Password */}
          <div
            className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setResetMethod("password")}
          >
            <div>
              <p className="text-base font-medium text-gray-900">
                Continue with password
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                Use your password to continue
              </p>
            </div>
            <input
              type="radio"
              name="resetMethod"
              value="password"
              checked={resetMethod === "password"}
              onChange={() => setResetMethod("password")}
              className="accent-blue-600 w-5 h-5 cursor-pointer"
            />
          </div>
        </div>

        {/* Continue button */}
        <button
          onClick={handleContinue}
          className="w-full h-14 rounded-full bg-blue-600 text-white font-semibold mt-6 cursor-pointer hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>
      </div>

      <Footer />

      {/* Sent Modal */}
      {showSentModal && (
        <SentModal user={user} onClose={() => setShowSentModal(false)} />
      )}
    </div>
  );
}
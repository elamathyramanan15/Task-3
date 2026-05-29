import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Modal1DidntGetCode from '../components/Modal1DidntGetCode';
import Modal2ChangeContact from '../components/Modal2ChangeContact';
import Toast from '../components/Toast';

const ConfirmPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [codeInput, setCodeInput] = useState('');
  const [showModal1, setShowModal1] = useState(false);
  const [showModal2, setShowModal2] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleContinue = async () => {
    const otp = codeInput.trim();

    if (!email) {
      alert("Email missing. Please sign up again.");
      return;
    }

    if (otp.length !== 6) {
      alert("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          otp: otp,
        }),
      });

      const data = await response.json();

      console.log("🔵 OTP VERIFY RESPONSE:", data);

      if (response.ok) {
        console.log("✅ OTP Verified Successfully");
        alert("Account created successfully. Please login now.");
        navigate("/");
      } else {
        alert(data.message || "OTP verification failed");
      }

    } catch (error) {
      console.error("OTP Verification Error:", error);
      alert("Server error. Please try again.");
    }
  };

  const handleResend = () => {
    setShowModal1(false);
    setShowToast(true);
    console.log("Resend OTP triggered (frontend only)");
  };

  const handleChangeContact = () => {
    setShowModal1(false);
    setShowModal2(true);
  };

  const closeAllModals = () => {
    setShowModal1(false);
    setShowModal2(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center">
      <div className="w-full max-w-[560px] pt-16 px-8">
        <div
          onClick={() => navigate('/signup')}
          className="text-gray-700 text-xl cursor-pointer mb-6 hover:opacity-70 inline-block"
        >
          ←
        </div>

        <h1 className="font-semibold text-2xl text-gray-900 mb-3">
          Enter the confirmation code
        </h1>

        <p className="text-sm text-gray-600 leading-relaxed">
          To confirm your account, enter the 6-digit code sent to{" "}
          <span className="font-bold text-gray-900">{email}</span>
        </p>

        <input
          type="text"
          placeholder="Confirmation code"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          className="w-full h-14 rounded-2xl border border-gray-300 px-5 text-base focus:outline-none focus:border-gray-400 mt-6"
          maxLength={6}
        />

        <button
          onClick={handleContinue}
          className="w-full h-14 rounded-full bg-blue-600 text-white font-semibold text-base mt-4 hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>

        <button
          onClick={() => setShowModal1(true)}
          className="w-full h-14 rounded-full border border-gray-300 text-gray-800 font-semibold text-base mt-3 bg-white hover:bg-gray-50 transition-colors"
        >
          I didn't get the code
        </button>

        <div
          onClick={() => navigate('/')}
          className="text-center text-blue-500 text-sm font-medium mt-8 cursor-pointer hover:underline"
        >
          I already have an account
        </div>
      </div>

      <footer className="mt-16 w-full max-w-4xl mx-auto px-4 flex flex-col items-center pb-8">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          {['Meta', 'About', 'Blog', 'Jobs', 'Help', 'API', 'Privacy', 'Terms', 'Locations', 'Instagram Lite', 'Contact Uploading & Non-Users', 'Meta Verified'].map((link) => (
            <a key={link} href="#" className="text-xs text-gray-400 hover:underline">
              {link}
            </a>
          ))}
        </div>

        <div className="flex flex-col items-center text-xs text-gray-400">
          <span>© 2026 Instagram from Meta</span>
        </div>
      </footer>

      <Modal1DidntGetCode
        isOpen={showModal1}
        onClose={closeAllModals}
        onResend={handleResend}
        onChangeContact={handleChangeContact}
      />

      <Modal2ChangeContact
        isOpen={showModal2}
        onClose={closeAllModals}
        onBack={() => {
          setShowModal2(false);
          setShowModal1(true);
        }}
      />

      <Toast
        show={showToast}
        message="Code sent to your email"
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default ConfirmPage;
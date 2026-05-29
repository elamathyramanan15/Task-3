import { useNavigate } from "react-router-dom";

export default function SentModal({ user, onClose }) {
  const navigate = useNavigate();

  const handleOk = () => {
    onClose();
    navigate("/");
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-[300px] w-full p-6 text-center relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 text-lg cursor-pointer hover:text-gray-700"
        >
          ✕
        </button>

        <h3 className="font-bold text-lg text-gray-900 mb-3">Sent!</h3>

        <p className="text-sm text-gray-600 leading-relaxed">
          We texted a password reset link to{" "}
          <span className="font-bold">{user.phoneDisplay}</span>. Tap on the
          link to reset your password.
        </p>

        <button
          onClick={handleOk}
          className="w-full h-11 rounded-full bg-blue-600 text-white font-semibold mt-4 cursor-pointer hover:bg-blue-700 transition-colors"
        >
          OK
        </button>
      </div>
    </div>
  );
}
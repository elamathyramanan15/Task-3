import { useEffect, useRef } from "react";

export default function FollowRequestsPanel({ isOpen, onClose, onBack }) {
  const panelRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      ref={panelRef}
      className={`fixed left-[72px] top-0 h-screen z-[60] transition-all duration-300 ease-in-out overflow-hidden ${
        isOpen ? "w-[397px]" : "w-0"
      }`}
      role="dialog"
      aria-label="Follow Requests"
    >
      <div className="w-[397px] h-full bg-white border-r border-[#dbdbdb] flex flex-col">
        <div className="flex items-center justify-between px-4 h-[56px] flex-shrink-0 border-b border-[#dbdbdb]">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#f5f5f5] transition-colors text-[#262626]"
            aria-label="Go back to notifications"
          >
            ←
          </button>

          <h1 className="text-[18px] font-semibold text-[#262626] absolute left-1/2 -translate-x-1/2">
            Follow Requests
          </h1>

          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#f5f5f5] transition-colors text-[#262626]"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <div className="w-[78px] h-[78px] rounded-full border border-[#dbdbdb] flex items-center justify-center mb-5">
            <span className="text-[34px]">👥</span>
          </div>

          <h2 className="text-[20px] font-semibold text-[#262626] mb-2">
            No Follow Requests
          </h2>

          <p className="text-sm text-[#8e8e8e] leading-5">
            Follow requests will appear here if private account approval is added later.
            Since all accounts are public now, users can follow directly.
          </p>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';

export default function FollowRequestItem({ request, onConfirm, onDelete }) {
  const [removing, setRemoving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  function handleConfirm() {
    setConfirmed(true);
    // Brief success visual, then fade out
    setTimeout(() => {
      setRemoving(true);
      // Wait for fade-out transition to finish before removing from DOM
      setTimeout(() => onConfirm(request.id), 300);
    }, 400);
  }

  function handleDelete() {
    setRemoving(true);
    setTimeout(() => onDelete(request.id), 300);
  }

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 transition-all duration-300 ease-in-out ${
        removing ? 'opacity-0 max-h-0 py-0 overflow-hidden' : 'opacity-100 max-h-24'
      }`}
    >
      {/* Avatar */}
      <div
        className="w-11 h-11 rounded-full flex-shrink-0 flex items-center justify-center text-white font-semibold text-base"
        style={{ backgroundColor: request.avatarColor }}
      >
        {request.username[0].toUpperCase()}
      </div>

      {/* Username + full name */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#262626] truncate leading-tight">
          {request.username}
        </p>
        <p className="text-[13px] text-[#8e8e8e] truncate leading-tight mt-0.5">
          {request.fullName}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {confirmed ? (
          <span className="w-[80px] h-[32px] flex items-center justify-center text-xs font-semibold text-[#0095f6]">
            Confirmed
          </span>
        ) : (
          <>
            <button
              onClick={handleConfirm}
              className="w-[80px] h-[32px] rounded-lg bg-[#0095f6] text-white text-sm font-semibold
                         hover:bg-[#1877f2] active:scale-95 transition-all duration-150"
            >
              Confirm
            </button>
            <button
              onClick={handleDelete}
              className="w-[80px] h-[32px] rounded-lg bg-white text-[#262626] text-sm font-semibold
                         border border-[#dbdbdb] hover:bg-[#f5f5f5] active:scale-95 transition-all duration-150"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
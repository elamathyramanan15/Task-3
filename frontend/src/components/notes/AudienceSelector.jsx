import React, { useEffect, useRef } from 'react';
import { NOTE_AUDIENCE } from '../../data/mockData';

export default function AudienceSelector({ isOpen, onClose, audience, setAudience }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div ref={ref} className="absolute bottom-14 left-1/2 transform -translate-x-1/2 bg-white border border-[#dbdbdb] rounded-xl py-2 z-20 min-w-[220px]">
      {NOTE_AUDIENCE.map((option) => (
        <button
          key={option.value}
          onClick={() => {
            setAudience(option.value);
            onClose();
          }}
          className="flex items-center w-full px-4 py-2 gap-3 hover:bg-[#fafafa] transition-colors"
        >
          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
            audience === option.value ? 'border-[#262626] bg-[#262626]' : 'border-[1.5px] border-[#262626]'
          }`}>
            {audience === option.value && <div className="w-2 h-2 rounded-full bg-white"></div>}
          </div>
          <span className="text-sm text-[#262626]">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
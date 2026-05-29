import React, { useEffect, useRef } from 'react';
import { EMOJI_SUGGESTIONS } from '../../data/mockData';

export default function EmojiPicker({ isOpen, onClose, onSelect }) {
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
    <div ref={ref} className="absolute bottom-12 left-1/2 transform -translate-x-1/2 bg-white border border-[#dbdbdb] rounded-xl p-2 z-20 flex flex-wrap gap-1 w-[280px]">
      {EMOJI_SUGGESTIONS.map((emoji, index) => (
        <button
          key={index}
          onClick={() => onSelect(emoji)}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#fafafa] text-xl"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
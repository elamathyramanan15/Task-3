import React from 'react';

export default function Avatar({ src, username, fullName, size = 56 }) {
  const sizeClasses = {
    56: 'w-14 h-14',
    44: 'w-11 h-11',
    24: 'w-6 h-6',
    96: 'w-24 h-24',
    100: 'w-[100px] h-[100px]'
  };

  if (src) {
    return <img src={src} alt={username} className={`${sizeClasses[size] || `w-[${size}px] h-[${size}px]`} rounded-full object-cover flex-shrink-0`} />;
  }

  return (
    <div className={`${sizeClasses[size] || `w-[${size}px] h-[${size}px]`} rounded-full bg-[#c7c7c7] flex items-center justify-center flex-shrink-0`}>
      <svg aria-label="User" fill="currentColor" height="60%" viewBox="0 0 24 24" width="60%" className="text-white">
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
      </svg>
    </div>
  );
}
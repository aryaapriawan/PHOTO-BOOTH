import React from 'react';

export const CoffeeStain: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 200 200"
    className={`pointer-events-none select-none opacity-20 filter blur-[0.5px] mix-blend-multiply ${className}`}
  >
    <path
      d="M100 20 C140 18, 180 50, 180 100 C180 145, 140 180, 100 180 C50 180, 20 145, 20 100 C20 55, 60 22, 100 20 Z"
      fill="none"
      stroke="#b28766"
      strokeWidth="6"
      strokeDasharray="15 5 25 3"
    />
    <path
      d="M98 25 C135 23, 172 52, 172 98 C172 138, 135 172, 98 172 C55 172, 28 138, 28 98 C28 58, 62 27, 98 25 Z"
      fill="none"
      stroke="#c89d7c"
      strokeWidth="2"
      opacity="0.6"
    />
    <circle cx="85" cy="85" r="45" fill="#dfbe9f" opacity="0.1" />
    <circle cx="120" cy="110" r="15" fill="#c89d7c" opacity="0.15" />
    <circle cx="70" cy="130" r="6" fill="#b28766" opacity="0.3" />
    <circle cx="140" cy="70" r="4" fill="#b28766" opacity="0.25" />
  </svg>
);

export const BotanicalBranch: React.FC<{ className?: string; flipped?: boolean }> = ({
  className = '',
  flipped = false,
}) => (
  <svg
    viewBox="0 0 100 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none drop-shadow-sm opacity-60 ${flipped ? '-scale-x-100' : ''} ${className}`}
  >
    {/* Stem */}
    <path
      d="M50 155 Q48 100 45 10"
      stroke="#5F6F52"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Leaves */}
    <path
      d="M47 130 C30 120 28 105 46 115"
      fill="#7E9971"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
    <path
      d="M48 110 C65 100 68 85 47 95"
      fill="#A2B38B"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
    <path
      d="M46 90 C25 80 25 65 45 75"
      fill="#7E9971"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
    <path
      d="M46 70 C65 60 65 45 45 55"
      fill="#A2B38B"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
    <path
      d="M45 45 C30 35 32 20 45 32"
      fill="#7E9971"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
    <path
      d="M45 25 C55 18 55 5 45 12"
      fill="#A2B38B"
      stroke="#5F6F52"
      strokeWidth="0.8"
    />
  </svg>
);

export const DriedFlower: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`pointer-events-none select-none ${className}`}>
    <svg viewBox="0 0 60 60" fill="none" className="w-12 h-12 opacity-80 drop-shadow-sm">
      <circle cx="30" cy="30" r="4" fill="#C98F91" />
      <ellipse cx="30" cy="18" rx="5" ry="8" fill="#E8C9C5" opacity="0.85" />
      <ellipse cx="30" cy="42" rx="5" ry="8" fill="#E8C9C5" opacity="0.85" />
      <ellipse cx="18" cy="30" rx="8" ry="5" fill="#E8C9C5" opacity="0.85" />
      <ellipse cx="42" cy="30" rx="8" ry="5" fill="#E8C9C5" opacity="0.85" />
      <ellipse cx="22" cy="22" rx="6" ry="6" fill="#F0D5D1" opacity="0.75" />
      <ellipse cx="38" cy="22" rx="6" ry="6" fill="#F0D5D1" opacity="0.75" />
      <ellipse cx="22" cy="38" rx="6" ry="6" fill="#F0D5D1" opacity="0.75" />
      <ellipse cx="38" cy="38" rx="6" ry="6" fill="#F0D5D1" opacity="0.75" />
    </svg>
  </div>
);


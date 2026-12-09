import React from 'react';
import { PinType } from '../../types';

interface PushPinProps {
  type?: PinType;
  className?: string;
}

export const PushPin: React.FC<PushPinProps> = ({ type = 'brass', className = '' }) => {
  if (type === 'none') return null;

  if (type === 'safety') {
    return (
      <div className={`relative z-20 pointer-events-none select-none ${className}`}>
        {/* Vintage metallic safety pin SVG */}
        <svg
          width="44"
          height="22"
          viewBox="0 0 50 25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md filter contrast-125"
        >
          <path
            d="M5 12C5 8 8 5 12 5H42C45 5 47 7 47 10C47 13 45 15 42 15H14C10 15 8 18 8 20C8 22 10 24 14 24H38"
            stroke="#9E9E9E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M40 3H46C47.6569 3 49 4.34315 49 6V14C49 15.6569 47.6569 17 46 17H40V3Z"
            fill="#BDBDBD"
            stroke="#757575"
            strokeWidth="1.5"
          />
          <circle cx="9" cy="19.5" r="3.5" fill="#757575" />
        </svg>
      </div>
    );
  }

  // Brass Pin
  return (
    <div className={`relative z-20 pointer-events-none select-none flex items-center justify-center ${className}`}>
      {/* Soft pin shadow */}
      <div className="absolute w-4 h-4 bg-black/25 rounded-full blur-[2px] translate-x-1 translate-y-1.5" />
      {/* 3D Brass Pin Dome */}
      <div className="w-5 h-5 rounded-full brass-pin border border-[#dfb15b]/60 flex items-center justify-center shadow-inner">
        <div className="w-1.5 h-1.5 rounded-full bg-white/70 -translate-x-0.5 -translate-y-0.5" />
      </div>
    </div>
  );
};


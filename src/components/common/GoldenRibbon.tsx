import React from 'react';

export const GoldenRibbonBow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none drop-shadow-md ${className}`}
  >
    {/* Left loop */}
    <path
      d="M60 45 C45 20 10 20 18 45 C25 65 52 50 60 48"
      stroke="#C5A059"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M60 45 C45 20 10 20 18 45 C25 65 52 50 60 48"
      stroke="#FFD782"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.8"
    />

    {/* Right loop */}
    <path
      d="M60 45 C75 20 110 20 102 45 C95 65 68 50 60 48"
      stroke="#C5A059"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M60 45 C75 20 110 20 102 45 C95 65 68 50 60 48"
      stroke="#FFD782"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.8"
    />

    {/* Center knot */}
    <ellipse cx="60" cy="46" rx="5" ry="4" fill="#C5A059" />
    <ellipse cx="59" cy="45" rx="3" ry="2.5" fill="#FFE29A" />

    {/* Left tail */}
    <path
      d="M58 50 C52 65 38 75 42 92"
      stroke="#C5A059"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M58 50 C52 65 38 75 42 92"
      stroke="#FFD782"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Right tail */}
    <path
      d="M62 50 C68 65 82 75 78 92"
      stroke="#C5A059"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M62 50 C68 65 82 75 78 92"
      stroke="#FFD782"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);


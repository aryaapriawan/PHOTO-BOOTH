import React from 'react';
import { TapeType } from '../../types';

interface WashiTapeProps {
  type?: TapeType;
  angle?: number;
  className?: string;
  width?: string;
}

export const WashiTape: React.FC<WashiTapeProps> = ({
  type = 'kraft',
  angle = 0,
  className = '',
  width = 'w-24',
}) => {
  if (type === 'none') return null;

  const getTapeStyle = () => {
    switch (type) {
      case 'grid':
        return 'washi-tape-grid border-t border-b border-romantic-line/30';
      case 'pink':
        return 'washi-tape-pink border-t border-b border-romantic-soft/40';
      case 'kraft':
      default:
        return 'bg-[#e8dcce]/90 border-t border-b border-[#c8b4a2]/40';
    }
  };

  return (
    <div
      className={`h-7 ${width} tape-torn-edges shadow-sm pointer-events-none select-none z-20 transition-transform ${getTapeStyle()} ${className}`}
      style={{
        transform: `rotate(${angle}deg)`,
      }}
    >
      {/* Subtle fiber line texture */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#8c7468_1px,transparent_1px)] [background-size:4px_4px]" />
    </div>
  );
};


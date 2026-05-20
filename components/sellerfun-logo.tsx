
import React from 'react';

interface SellerfunLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export const SellerfunLogo: React.FC<SellerfunLogoProps> = ({ 
  width = 24, 
  height = 24, 
  className 
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect 
        x="2" 
        y="6" 
        width="20" 
        height="12" 
        rx="3" 
        fill="#14b8a6" 
        opacity="0.1"
      />
      <path 
        d="M2 9c0-1.657 1.343-3 3-3h14c1.657 0 3 1.343 3 3v6c0 1.657-1.343 3-3 3H5c-1.657 0-3-1.343-3-3V9z" 
        stroke="#14b8a6" 
        strokeWidth="2"
      />
      <circle cx="8" cy="12" r="2" fill="#14b8a6" />
      <circle cx="16" cy="12" r="2" fill="#14b8a6" opacity="0.6" />
    </svg>
  );
};

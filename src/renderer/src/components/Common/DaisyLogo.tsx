import React from 'react';

interface DaisyLogoProps {
  className?: string;
  size?: number;
}

export const DaisyLogo: React.FC<DaisyLogoProps> = ({ className = '', size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 ${className}`}
    >
      {/* 8 Soft Petals */}
      <ellipse cx="16" cy="7" rx="3" ry="5" fill="#F4F4F5" fillOpacity="0.9" />
      <ellipse cx="16" cy="25" rx="3" ry="5" fill="#F4F4F5" fillOpacity="0.9" />
      <ellipse cx="7" cy="16" rx="5" ry="3" fill="#F4F4F5" fillOpacity="0.9" />
      <ellipse cx="25" cy="16" rx="5" ry="3" fill="#F4F4F5" fillOpacity="0.9" />
      <ellipse cx="9.6" cy="9.6" rx="3.2" ry="4.8" transform="rotate(-45 9.6 9.6)" fill="#F4F4F5" fillOpacity="0.85" />
      <ellipse cx="22.4" cy="22.4" rx="3.2" ry="4.8" transform="rotate(-45 22.4 22.4)" fill="#F4F4F5" fillOpacity="0.85" />
      <ellipse cx="22.4" cy="9.6" rx="3.2" ry="4.8" transform="rotate(45 22.4 9.6)" fill="#F4F4F5" fillOpacity="0.85" />
      <ellipse cx="9.6" cy="22.4" rx="3.2" ry="4.8" transform="rotate(45 9.6 22.4)" fill="#F4F4F5" fillOpacity="0.85" />
      
      {/* Daisy Golden Center */}
      <circle cx="16" cy="16" r="5" fill="#F59E0B" />
      <circle cx="16" cy="16" r="4.2" fill="#FBBF24" />
    </svg>
  );
};

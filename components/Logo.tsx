import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'color' | 'white';
}

const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10", variant = 'color' }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="logoGradient" x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F46E5" />
        <stop offset="100%" stopColor="#9333EA" />
      </linearGradient>
    </defs>
    
    {/* House Container */}
    <path 
      d="M50 10 L15 38 V85 C15 89.4 18.6 93 23 93 H77 C81.4 93 85 89.4 85 85 V38 L50 10 Z" 
      fill={variant === 'color' ? "url(#logoGradient)" : "white"} 
      className="drop-shadow-sm"
    />
    
    {/* Left Person (Cutout) */}
    <circle cx="38" cy="52" r="7" fill={variant === 'color' ? "white" : "#4F46E5"} />
    <path 
      d="M38 63 C31 63 27 68 27 77 V93 H49 V77 C49 68 45 63 38 63 Z" 
      fill={variant === 'color' ? "white" : "#4F46E5"} 
    />
    
    {/* Right Person (Cutout) */}
    <circle cx="62" cy="52" r="7" fill={variant === 'color' ? "white" : "#4F46E5"} />
    <path 
      d="M62 63 C55 63 51 68 51 77 V93 H73 V77 C73 68 69 63 62 63 Z" 
      fill={variant === 'color' ? "white" : "#4F46E5"} 
    />

    {/* Connection/Roof highlight */}
    <path d="M50 20 L75 40 H25 L50 20 Z" fill="white" fillOpacity="0.2" />
  </svg>
);

export default Logo;
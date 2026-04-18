import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export function ApnaGigLogo({ className, size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="scooter-body" x1="0" y1="0" x2="100" y2="100">
          <stop offset="0%" stopColor="#0D6E6E" />
          <stop offset="100%" stopColor="#0a5252" />
        </linearGradient>
        <linearGradient id="delivery-bag" x1="0" y1="100" x2="100" y2="0">
          <stop offset="0%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>

      {/* Speed lines (Animated) */}
      <g stroke="#0D6E6E" strokeWidth="2.5" strokeLinecap="round" opacity="0.4">
        <line x1="10" y1="35" x2="30" y2="35">
          <animate attributeName="x1" values="100;-20" dur="0.6s" repeatCount="indefinite" />
          <animate attributeName="x2" values="120;0" dur="0.6s" repeatCount="indefinite" />
        </line>
        <line x1="20" y1="65" x2="45" y2="65">
          <animate attributeName="x1" values="100;-20" dur="0.4s" repeatCount="indefinite" />
          <animate attributeName="x2" values="125;5" dur="0.4s" repeatCount="indefinite" />
        </line>
        <line x1="5" y1="85" x2="25" y2="85">
          <animate attributeName="x1" values="100;-20" dur="0.5s" repeatCount="indefinite" />
          <animate attributeName="x2" values="120;0" dur="0.5s" repeatCount="indefinite" />
        </line>
        <line x1="15" y1="50" x2="30" y2="50" stroke="#F5A623">
          <animate attributeName="x1" values="100;-20" dur="0.7s" repeatCount="indefinite" />
          <animate attributeName="x2" values="115;-5" dur="0.7s" repeatCount="indefinite" />
        </line>
      </g>

      {/* Main Scooter + Rider (Bouncing Assembly) */}
      <g>
        <animateTransform 
          attributeName="transform" 
          type="translate" 
          values="0,0; 0,-2.5; 0,0" 
          dur="0.35s" 
          repeatCount="indefinite" 
        />
        
        {/* Delivery Backpack */}
        <rect x="22" y="30" width="22" height="26" rx="4" fill="url(#delivery-bag)" />
        <path d="M 22 40 L 44 40" stroke="#fff" strokeWidth="2" opacity="0.3" />
        <path d="M 33 46 L 33 52 M 30 49 L 36 49" stroke="#fff" strokeWidth="2" strokeLinecap="round" />

        {/* Rider Body / Torso */}
        <path d="M 38 48 Q 45 28 55 25 L 68 32 Q 58 45 48 55 Z" fill="#1A1A2E" />
        
        {/* Helmet */}
        <circle cx="62" cy="18" r="9" fill="url(#scooter-body)" />
        <path d="M 64 12 Q 72 15 70 23 L 60 23 Z" fill="#F5A623" opacity="0.9" />

        {/* Arms */}
        <path d="M 52 32 Q 65 35 72 42" fill="none" stroke="#1A1A2E" strokeWidth="5.5" strokeLinecap="round" />

        {/* Scooter Body */}
        <path d="M 35 55 L 60 55 L 75 45 L 82 72 L 40 72 Z" fill="url(#scooter-body)" />
        <path d="M 60 55 L 70 42 L 72 45" fill="none" stroke="url(#scooter-body)" strokeWidth="4.5" strokeLinecap="round" />
        
        {/* Floating Headlight */}
        <ellipse cx="82" cy="55" rx="3" ry="6" fill="#1A1A2E" />
        <path d="M 85 55 L 98 50 L 98 60 Z" fill="#F5A623" opacity="0.6">
          <animate attributeName="opacity" values="0.4;0.8;0.4" dur="0.15s" repeatCount="indefinite" />
        </path>

        {/* Left Leg */}
        <path d="M 45 50 L 52 65 L 48 65" fill="none" stroke="#1A1A2E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Wheels (Static position relative to origin, but spinning) */}
      <g>
        {/* Back Wheel */}
        <circle cx="38" cy="72" r="14" fill="#FAFAF9" stroke="#1A1A2E" strokeWidth="4" />
        <circle cx="38" cy="72" r="4" fill="#F5A623" />
        <g style={{ transformOrigin: '38px 72px' }}>
          <animateTransform 
            attributeName="transform" 
            type="rotate" 
            from="0" 
            to="360" 
            dur="0.4s" 
            repeatCount="indefinite" 
          />
          <line x1="38" y1="58" x2="38" y2="86" stroke="#1A1A2E" strokeWidth="2" opacity="0.3" />
          <line x1="24" y1="72" x2="52" y2="72" stroke="#1A1A2E" strokeWidth="2" opacity="0.3" />
        </g>

        {/* Front Wheel */}
        <circle cx="78" cy="72" r="12" fill="#FAFAF9" stroke="#1A1A2E" strokeWidth="4" />
        <circle cx="78" cy="72" r="4" fill="#F5A623" />
        <g style={{ transformOrigin: '78px 72px' }}>
          <animateTransform 
            attributeName="transform" 
            type="rotate" 
            from="0" 
            to="360" 
            dur="0.4s" 
            repeatCount="indefinite" 
          />
          <line x1="78" y1="60" x2="78" y2="84" stroke="#1A1A2E" strokeWidth="2" opacity="0.3" />
          <line x1="66" y1="72" x2="90" y2="72" stroke="#1A1A2E" strokeWidth="2" opacity="0.3" />
        </g>
      </g>
    </svg>
  );
}

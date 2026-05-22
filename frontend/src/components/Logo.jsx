// src/components/Logo.jsx
import React from "react";

export default function Logo({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
    >
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#818cf8" />
          <stop offset="100%" stop-color="#6366f1" />
        </linearGradient>
        <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#818cf8" floodOpacity="0.4" />
        </filter>
      </defs>
      
      {/* Background shape with border */}
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="9.5"
        fill="#090d16"
        stroke="rgba(255, 255, 255, 0.08)"
        className="transition-all duration-300"
      />
      
      {/* Connecting referral line nodes forming abstract 'R' */}
      <g filter="url(#glow)">
        <path
          d="M10 8.5C10 8.5 16 6.5 19.5 8.5C23 10.5 23 15 19.5 17C16 19 10 17 10 17V24.5"
          stroke="url(#logoGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 15.5L21 24.5"
          stroke="url(#logoGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      
      {/* Nodes (referral connections) */}
      <circle cx="10" cy="8.5" r="1.5" fill="#f3e8ff" />
      <circle cx="19.5" cy="8.5" r="1.5" fill="#e0e7ff" />
      <circle cx="10" cy="17" r="1.5" fill="#e0e7ff" />
      <circle cx="21" cy="24.5" r="1.5" fill="#f3e8ff" />
      <circle cx="10" cy="24.5" r="1.5" fill="#e0e7ff" />
    </svg>
  );
}

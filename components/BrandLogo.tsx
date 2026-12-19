import React from "react";

export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill="#101D30"
        stroke="#56C8F5"
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />
      <path
        d="M20 7V33M7 20H33M10.8 10.8L29.2 29.2M29.2 10.8L10.8 29.2"
        stroke="#56C8F5"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M17.5 10L20 12.5L22.5 10M17.5 30L20 27.5L22.5 30M10 17.5L12.5 20L10 22.5M30 17.5L27.5 20L30 22.5"
        stroke="#F5F8FC"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="4" fill="#07111F" stroke="#56C8F5" strokeWidth="2" />
      <circle cx="20" cy="20" r="1.6" fill="#FF4D5A" />
    </svg>
  );
}

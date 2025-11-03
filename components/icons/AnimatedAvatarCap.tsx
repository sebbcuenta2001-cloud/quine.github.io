import React from 'react';

const AnimatedAvatarCap: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes cap-bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-2px); }
      }
      .cap-group {
        animation: cap-bob 2.5s infinite ease-in-out;
        transform-origin: center;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g>
        <circle cx="50" cy="50" r="40" fill="#f9d771"/>
        <circle cx="38" cy="50" r="4" fill="#333"/>
        <circle cx="62" cy="50" r="4" fill="#333"/>
        <path d="M35 65 Q50 75 65 65" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
      <g className="cap-group">
        {/* Cap */}
        <path d="M25 45 C 35 30, 65 30, 75 45 L 75 35 C 65 20, 35 20, 25 35 Z" fill="#2563eb" />
        {/* Brim */}
        <path d="M20 45 Q 50 55, 80 45" fill="#2563eb" />
      </g>
    </svg>
  </>
);

export default AnimatedAvatarCap;

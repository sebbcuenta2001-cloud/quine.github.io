import React from 'react';

const AnimatedAvatarCool: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes cool-bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-2px); }
      }
      .cool-face {
        animation: cool-bob 2s infinite ease-in-out;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g className="cool-face">
        <circle cx="50" cy="50" r="40" fill="#f9d771"/>
        {/* Sunglasses */}
        <path d="M25 40 H 75 V 55 H 25 Z" fill="#222" stroke="#111" strokeWidth="2" rx="5"/>
        <path d="M48 40 V 35 H 52 V 40" fill="#222" stroke="#111" strokeWidth="2"/>
        {/* Smile */}
        <path d="M35 65 Q50 75 65 65" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
  </>
);

export default AnimatedAvatarCool;

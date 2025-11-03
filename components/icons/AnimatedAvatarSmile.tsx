import React from 'react';

const AnimatedAvatarSmile: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.03); }
      }
      .smiling-face {
        animation: pulse 3s infinite ease-in-out;
        transform-origin: center;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g className="smiling-face">
        <circle cx="50" cy="50" r="40" fill="#f9d771"/>
        <circle cx="38" cy="45" r="4" fill="#333"/>
        <circle cx="62" cy="45" r="4" fill="#333"/>
        <path d="M35 60 Q50 75 65 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
  </>
);

export default AnimatedAvatarSmile;

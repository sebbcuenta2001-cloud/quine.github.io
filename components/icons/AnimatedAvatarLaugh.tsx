import React from 'react';

const AnimatedAvatarLaugh: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes laugh-shake {
        0%, 100% { transform: translate(0, 0) rotate(0); }
        25% { transform: translate(1px, -1px) rotate(-2deg); }
        50% { transform: translate(-1px, 1px) rotate(2deg); }
        75% { transform: translate(1px, 1px) rotate(-1deg); }
      }
      .laughing-face {
        animation: laugh-shake 0.5s infinite;
        transform-origin: center;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g className="laughing-face">
        <circle cx="50" cy="50" r="40" fill="#f9d771"/>
        <path d="M30 45 C 35 35, 40 35, 45 45" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M70 45 C 65 35, 60 35, 55 45" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M25 60 C 35 85, 65 85, 75 60 L 25 60 Z" fill="#333"/>
      </g>
    </svg>
  </>
);

export default AnimatedAvatarLaugh;

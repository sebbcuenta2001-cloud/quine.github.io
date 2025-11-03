import React from 'react';

const AnimatedAvatarHappy: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes bounce {
        0%, 100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-5px);
        }
      }
      .happy-bounce {
        animation: bounce 2s infinite ease-in-out;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g className="happy-bounce">
        <circle cx="50" cy="50" r="40" fill="#f9d771"/>
        <path d="M35 40 C 40 35, 45 35, 50 40" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M65 40 C 60 35, 55 35, 50 40" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M30 60 Q50 85 70 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
  </>
);

export default AnimatedAvatarHappy;

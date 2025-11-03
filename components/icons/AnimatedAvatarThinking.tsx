import React from 'react';

const AnimatedAvatarThinking: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes look-around {
        0%, 100% { transform: translateX(0); }
        40%, 60% { transform: translateX(3px); }
      }
      .thinking-eyes {
        animation: look-around 4s infinite ease-in-out;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="50" cy="50" r="40" fill="#f9d771"/>
      <g className="thinking-eyes">
        <circle cx="38" cy="45" r="4"/>
        <circle cx="62" cy="45" r="4"/>
      </g>
      <path d="M40 60 H 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {/* Hand */}
      <path d="M50 70 C 40 75, 35 85, 45 90" stroke="#333" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 70 C 40 75, 35 85, 45 90" stroke="#f0e4d7" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </>
);

export default AnimatedAvatarThinking;

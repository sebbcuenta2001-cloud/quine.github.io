import React from 'react';

const AnimatedAvatarWink: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes wink {
        0%, 90%, 100% {
          transform: scaleY(1);
        }
        95% {
          transform: scaleY(0.1);
        }
      }
      .wink-eye {
        animation: wink 4s infinite;
        transform-origin: center;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="50" cy="50" r="45" fill="#f0e4d7" stroke="#333" strokeWidth="2"/>
      <circle cx="35" cy="45" r="5" fill="#333"/>
      <ellipse cx="65" cy="45" rx="5" ry="5" fill="#333" className="wink-eye"/>
      <path d="M35 65 Q50 75 65 65" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  </>
);

export default AnimatedAvatarWink;

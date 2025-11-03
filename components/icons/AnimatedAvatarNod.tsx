import React from 'react';

const AnimatedAvatarNod: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <>
    <style>{`
      @keyframes nod {
        0%, 100% {
          transform: translateY(0) rotate(0);
        }
        25% {
          transform: translateY(2px) rotate(2deg);
        }
        75% {
          transform: translateY(-2px) rotate(-2deg);
        }
      }
      .nodding-head {
        animation: nod 3s infinite ease-in-out;
        transform-origin: 50% 90%;
      }
    `}</style>
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g className="nodding-head">
        <path d="M25,50 Q50,20 75,50 C 70,20 30,20 25,50" fill="#6a4f4b"/>
        <circle cx="50" cy="50" r="30" fill="#f0e4d7"/>
      </g>
      <path d="M40 75 C 40 95, 60 95, 60 75 Z" fill="#4a7a96"/>
      <g className="nodding-head">
        <circle cx="42" cy="50" r="3" fill="#333"/>
        <circle cx="58" cy="50" r="3" fill="#333"/>
        <path d="M45 60 Q50 65 55 60" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
  </>
);

export default AnimatedAvatarNod;

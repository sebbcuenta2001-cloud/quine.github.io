import React from 'react';

const DefaultAvatar: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx="12" cy="12" r="10" fill="#E5E7EB"/>
    <path d="M12 15C14.7614 15 17 12.7614 17 10C17 7.23858 14.7614 5 12 5C9.23858 5 7 7.23858 7 10C7 12.7614 9.23858 15 12 15Z" fill="#9CA3AF"/>
    <path d="M5.50659 19.5C6.01217 17.062 8.76142 16 12 16C15.2386 16 17.9878 17.062 18.4934 19.5C16.5441 20.9168 14.3643 21.5 12 21.5C9.63566 21.5 7.45591 20.9168 5.50659 19.5Z" fill="#9CA3AF"/>
  </svg>
);

export default DefaultAvatar;

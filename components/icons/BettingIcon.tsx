
import React from 'react';

// Re-purposed as Home icon from user's image
const BettingIcon: React.FC<{ active?: boolean }> = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7">
        <path d="M4.75 11.25L12 4.25L19.25 11.25V20.25H4.75V11.25Z" fill={active ? 'white' : 'none'} stroke={active ? 'none' : 'currentColor'} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9.5 15H14.5" stroke={active ? '#3B82F6' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

export default BettingIcon;
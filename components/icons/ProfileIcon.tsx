
import React from 'react';

const ProfileIcon: React.FC<{ active?: boolean }> = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7">
        <path d="M12 2.75C15.4518 2.75 18.25 5.54822 18.25 9C18.25 12.4518 15.4518 15.25 12 15.25C8.54822 15.25 5.75 12.4518 5.75 9C5.75 5.54822 8.54822 2.75 12 2.75Z" fill={active ? 'white' : 'none'} stroke={active ? 'none' : 'currentColor'} strokeWidth="1.5"/>
        <path d="M4.75 18.25C4.75 16.0409 6.54091 14.25 8.75 14.25H15.25C17.4591 14.25 19.25 16.0409 19.25 18.25V21.25H4.75V18.25Z" stroke={active ? '#3B82F6' : 'currentColor'} strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
);

export default ProfileIcon;
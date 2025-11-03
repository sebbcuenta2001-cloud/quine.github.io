import React from 'react';

const ResultsIcon: React.FC<{ active?: boolean }> = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6">
        <path d="M8.75 4.75H15.25C15.8023 4.75 16.25 5.19772 16.25 5.75V19.25C16.25 19.8023 15.8023 20.25 15.25 20.25H8.75C8.19772 20.25 7.75 19.8023 7.75 19.25V5.75C7.75 5.19772 8.19772 4.75 8.75 4.75Z" stroke={active ? 'white' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10.75 8.5H13.25" stroke={active ? '#3B82F6' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10.75 12H13.25" stroke={active ? '#3B82F6' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10.75 15.5H13.25" stroke={active ? '#3B82F6' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export default ResultsIcon;

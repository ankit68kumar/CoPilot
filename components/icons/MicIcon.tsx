
import React from 'react';

interface MicIconProps {
  isListening: boolean;
}

const MicIcon: React.FC<MicIconProps> = ({ isListening }) => (
  <div className="relative">
    {isListening && (
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
    )}
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      className="h-6 w-6 relative" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" 
      />
    </svg>
  </div>
);

export default MicIcon;
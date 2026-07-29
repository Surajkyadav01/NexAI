import React from 'react';
import nexAiLogo from '../assets/nexai-logo.jpg';

interface NexAiLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const NexAiLogo: React.FC<NexAiLogoProps> = ({ className = '', size = 'md' }) => {
  const sizeMap = {
    xs: 'w-4 h-4 rounded-md',
    sm: 'w-5 h-5 rounded-md',
    md: 'w-7 h-7 rounded-lg',
    lg: 'w-9 h-9 rounded-xl',
    xl: 'w-11 h-11 rounded-xl',
    '2xl': 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl',
  };

  const dimClass = sizeMap[size] || 'w-7 h-7 rounded-lg';

  return (
    <img
      src={nexAiLogo}
      alt="NexAI Logo"
      className={`${dimClass} object-cover select-none shrink-0 ${className}`}
      referrerPolicy="no-referrer"
    />
  );
};


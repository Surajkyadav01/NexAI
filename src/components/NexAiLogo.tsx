import React from 'react';

interface NexAiLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const NexAiLogo: React.FC<NexAiLogoProps> = ({ className = '', size = 'md' }) => {
  const sizeMap = {
    xs: 'w-4 h-4 rounded-md',
    sm: 'w-5 h-5 rounded-md',
    md: 'w-7 h-7 sm:w-8 sm:h-8 rounded-lg',
    lg: 'w-8.5 h-8.5 rounded-lg',
    xl: 'w-10 h-10 rounded-xl',
    '2xl': 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl',
  };

  const dimClass = sizeMap[size] || 'w-7 h-7 rounded-lg';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-sm shadow-indigo-500/20 ${dimClass} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[58%] h-[58%]"
      >
        {/* Primary AI Sparkle */}
        <path
          d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
          fill="currentColor"
        />
        {/* Accent Top-Right Mini Sparkle */}
        <path
          d="M19 3C19 4.65685 17.6569 6 16 6C17.6569 6 19 7.34315 19 9C19 7.34315 20.3431 6 22 6C20.3431 6 19 4.65685 19 3Z"
          fill="#38BDF8"
        />
      </svg>
    </div>
  );
};




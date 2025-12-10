import React from 'react';

interface ProgressBarProps {
  progress: number;
  className?: string;
  colorClass?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, className = '', colorClass = 'bg-teal-500' }) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  
  return (
    <div className={`w-full bg-gray-200 rounded-full h-2.5 ${className}`}>
      <div 
        className={`${colorClass} h-2.5 rounded-full transition-all duration-500 ease-out`} 
        style={{ width: `${clampedProgress}%` }}
      ></div>
    </div>
  );
};

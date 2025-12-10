import React from 'react';
import { Sparkles } from 'lucide-react';

interface GeminiCoachProps {
  message: string;
  isLoading?: boolean;
}

export const GeminiCoach: React.FC<GeminiCoachProps> = ({ message, isLoading }) => {
  if (!message && !isLoading) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-lg p-4 mt-4 flex items-start gap-3 shadow-sm">
      <div className="bg-white p-2 rounded-full shadow-sm shrink-0">
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-indigo-900 mb-1">Coach Compass</h4>
        {isLoading ? (
          <div className="flex space-x-1 animate-pulse h-5 items-center">
            <div className="w-2 h-2 bg-indigo-300 rounded-full"></div>
            <div className="w-2 h-2 bg-indigo-300 rounded-full"></div>
            <div className="w-2 h-2 bg-indigo-300 rounded-full"></div>
          </div>
        ) : (
          <p className="text-sm text-indigo-800 leading-relaxed">{message}</p>
        )}
      </div>
    </div>
  );
};

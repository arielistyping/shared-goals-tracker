import React from 'react';
import { User, Users } from 'lucide-react';

interface WelcomeModalProps {
  onSelect: (role: 'ME' | 'PARTNER') => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onSelect }) => {
  return (
    <div className="fixed inset-0 bg-slate-900/90 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 text-center">
        <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Users className="w-8 h-8" />
        </div>
        
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Welcome to Us2026</h1>
        <p className="text-slate-500 mb-8">Who is checking in today?</p>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onSelect('ME')}
            className="group relative p-6 rounded-xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left"
          >
            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <User className="w-5 h-5" />
            </div>
            <span className="block font-bold text-slate-800 group-hover:text-indigo-700">Me</span>
            <span className="text-xs text-slate-400 group-hover:text-indigo-500">Wife / User A</span>
          </button>

          <button
            onClick={() => onSelect('PARTNER')}
            className="group relative p-6 rounded-xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left"
          >
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <User className="w-5 h-5" />
            </div>
            <span className="block font-bold text-slate-800 group-hover:text-indigo-700">Him</span>
            <span className="text-xs text-slate-400 group-hover:text-indigo-500">Husband / User B</span>
          </button>
        </div>
        
        <p className="mt-8 text-xs text-slate-400">
          Tracking together keeps us together.
        </p>
      </div>
    </div>
  );
};
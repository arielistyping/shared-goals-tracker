import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, endOfWeek } from 'date-fns';

interface WeekPickerProps {
  currentWeekStart: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export const WeekPicker: React.FC<WeekPickerProps> = ({ currentWeekStart, onPrev, onNext, onToday }) => {
  const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
  const isCurrentWeek = new Date().getTime() >= currentWeekStart.getTime() && new Date().getTime() <= weekEnd.getTime();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-sm mb-6 gap-3">
      <div className="flex items-center gap-2">
         <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
            <Calendar className="w-5 h-5" />
         </div>
         <span className="font-semibold text-slate-700">Weekly Overview</span>
      </div>

      <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
        <button 
          onClick={onPrev}
          className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-500 hover:text-indigo-600 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="px-4 text-sm font-medium text-slate-700 min-w-[140px] text-center">
            {format(currentWeekStart, 'MMM d')} - {format(weekEnd, 'MMM d')}
        </div>

        <button 
          onClick={onNext}
          className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-500 hover:text-indigo-600 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <button 
        onClick={onToday}
        disabled={isCurrentWeek}
        className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${isCurrentWeek ? 'text-slate-300 cursor-default' : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'}`}
      >
        Jump to Today
      </button>
    </div>
  );
};
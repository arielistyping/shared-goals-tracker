import React, { useState } from 'react';
import { Goal } from '../types';
import { ProgressBar } from './ui/ProgressBar';
import { ChevronDown, ChevronUp, MessageCircle, CheckCircle2, Pencil } from 'lucide-react';
import { format } from 'date-fns';

interface GoalCardProps {
  goal: Goal;
  onCheckIn: (goalId: string) => void;
  onEdit: (goal: Goal) => void;
  isExpandedInitial?: boolean;
  currentUserRole: 'ME' | 'PARTNER';
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onCheckIn, onEdit, isExpandedInitial = false, currentUserRole }) => {
  const [isExpanded, setIsExpanded] = useState(isExpandedInitial);

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-green-500';
    if (progress > 50) return 'bg-teal-500';
    return 'bg-blue-500';
  };

  const getBadgeInfo = (type: string, role: 'ME' | 'PARTNER') => {
    if (type === 'SHARED') {
        return { label: 'Shared', className: 'bg-purple-100 text-purple-700 border-purple-200' };
    }

    const isMyGoalData = (role === 'ME' && type === 'INDIVIDUAL_ME') || (role === 'PARTNER' && type === 'INDIVIDUAL_PARTNER');
    
    if (isMyGoalData) {
        return { label: 'My Goal', className: 'bg-rose-100 text-rose-700 border-rose-200' };
    } else {
        return { label: "Partner's Goal", className: 'bg-blue-100 text-blue-700 border-blue-200' };
    }
  };

  const badge = getBadgeInfo(goal.type, currentUserRole);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden transition-all hover:shadow-md group">
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badge.className}`}>
            {badge.label}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium bg-slate-50 px-2 py-1 rounded-md">
               {goal.category}
            </span>
            <button 
              onClick={() => onEdit(goal)}
              className="text-slate-300 hover:text-indigo-600 transition-colors p-1"
              aria-label="Edit Goal"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-1">{goal.title}</h3>
        <p className="text-slate-500 text-sm mb-4 line-clamp-2 whitespace-pre-line">{goal.description}</p>
        
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progress</span>
            <span className="font-semibold">{goal.currentProgress}%</span>
          </div>
          <ProgressBar progress={goal.currentProgress} colorClass={getProgressColor(goal.currentProgress)} />
        </div>

        <div className="flex items-center justify-between mt-4">
           <button 
             onClick={() => setIsExpanded(!isExpanded)}
             className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1 focus:outline-none"
           >
             {isExpanded ? 'Hide Details' : 'View History'}
             {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
           </button>

           <button 
             onClick={() => onCheckIn(goal.id)}
             className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
           >
             <CheckCircle2 className="w-4 h-4" />
             Weekly Check-in
           </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-slate-50 border-t border-slate-100 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Check-in History</h4>
            {goal.checkIns.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No check-ins yet. Start tracking today!</p>
            ) : (
                <div className="space-y-4">
                    {goal.checkIns.slice().reverse().map((checkIn) => (
                        <div key={checkIn.id} className="relative pl-4 border-l-2 border-slate-200 last:border-0 pb-2">
                            <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300"></div>
                            <div className="flex justify-between items-start">
                                <span className="text-xs text-slate-500 font-mono">{format(new Date(checkIn.date), 'MMM d, yyyy')}</span>
                                {checkIn.mood === 'great' && <span className="text-xs">🚀</span>}
                                {checkIn.mood === 'struggling' && <span className="text-xs">🌧️</span>}
                            </div>
                            <p className="text-sm text-slate-700 mt-1">{checkIn.note}</p>
                            {checkIn.aiFeedback && (
                                <div className="mt-2 bg-indigo-50 p-2 rounded text-xs text-indigo-800 flex gap-2">
                                    <MessageCircle className="w-3 h-3 shrink-0 mt-0.5" />
                                    {checkIn.aiFeedback}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}
    </div>
  );
};
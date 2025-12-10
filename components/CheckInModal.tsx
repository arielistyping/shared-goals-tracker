import React, { useState, useEffect } from 'react';
import { Goal, CheckIn } from '../types';
import { X, CalendarDays } from 'lucide-react';
import { getSupportiveFeedback } from '../services/geminiService';
import { GeminiCoach } from './GeminiCoach';
import { format, startOfWeek, endOfWeek } from 'date-fns';

interface CheckInModalProps {
  goal: Goal | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (goalId: string, update: CheckIn, newProgress: number) => void;
  currentUser: string;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({ goal, isOpen, onClose, onSave, currentUser }) => {
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState('');
  const [mood, setMood] = useState<'great' | 'good' | 'neutral' | 'struggling'>('good');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  useEffect(() => {
    if (goal) {
      setProgress(goal.currentProgress);
      setNote('');
      setMood('good');
      setAiResponse('');
    }
  }, [goal, isOpen]);

  if (!isOpen || !goal) return null;

  const currentDate = new Date();
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 }); // Sunday
  const dateRangeLabel = `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')}`;

  const handleGetAdvice = async () => {
    setIsLoadingAi(true);
    const mockCheckIn: CheckIn = {
        id: 'temp',
        date: new Date().toISOString(),
        progressUpdate: progress,
        note,
        mood
    };
    const feedback = await getSupportiveFeedback(goal, mockCheckIn, currentUser);
    setAiResponse(feedback);
    setIsLoadingAi(false);
  };

  const handleSave = () => {
    const newCheckIn: CheckIn = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      progressUpdate: progress,
      note,
      mood,
      aiFeedback: aiResponse
    };
    onSave(goal.id, newCheckIn, progress);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 bg-slate-50 rounded-t-2xl">
          <div className="flex justify-between items-start mb-2">
             <div className="flex items-center gap-2 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                <CalendarDays className="w-3 h-3" />
                Week of {dateRangeLabel}
             </div>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-6 h-6" />
             </button>
          </div>
          <h2 className="text-xl font-bold text-slate-800">{goal.title}</h2>
          <p className="text-sm text-slate-500 mt-1">Sunday 1:1 Check-in</p>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Progress Slider */}
          <div>
            <label className="flex justify-between text-sm font-medium text-slate-700 mb-2">
              <span>Total Progress</span>
              <span className="text-teal-600 font-bold">{progress}%</span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={progress} 
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>Start</span>
                <span>Halfway</span>
                <span>Done!</span>
            </div>
          </div>

          {/* Mood Selector */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">How did this week go?</label>
            <div className="grid grid-cols-4 gap-2">
                {[
                    { val: 'great', emoji: '🚀', label: 'Crushed it' },
                    { val: 'good', emoji: '🙂', label: 'Good' },
                    { val: 'neutral', emoji: '😐', label: 'Okay' },
                    { val: 'struggling', emoji: '🌧️', label: 'Hard' }
                ].map(m => (
                    <button
                        key={m.val}
                        onClick={() => setMood(m.val as any)}
                        className={`p-3 rounded-lg border text-center transition-all ${
                            mood === m.val 
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200' 
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        <div className="text-2xl mb-1">{m.emoji}</div>
                        <div className="text-xs font-medium">{m.label}</div>
                    </button>
                ))}
            </div>
          </div>

          {/* Reflection */}
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">Weekly Reflection & Next Steps</label>
             <textarea 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 outline-none h-32 resize-none"
                placeholder="What wins did you have this week? What is the focus for next week?"
             />
          </div>
          
          {/* AI Helper Button */}
          {(!aiResponse && !isLoadingAi) && (
              <button 
                onClick={handleGetAdvice}
                className="w-full py-3 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl text-sm text-indigo-700 font-medium hover:from-indigo-100 hover:to-purple-100 flex items-center justify-center gap-2 transition-all"
              >
                  ✨ Ask Compass for 1:1 Feedback
              </button>
          )}

          <GeminiCoach message={aiResponse} isLoading={isLoadingAi} />

          <div className="pt-2 flex justify-end gap-3 border-t border-slate-100 mt-4">
             <button 
               onClick={onClose}
               className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors"
             >
               Cancel
             </button>
             <button 
               onClick={handleSave}
               className="px-6 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-all shadow-sm"
             >
               Save Weekly Check-in
             </button>
          </div>

        </div>
      </div>
    </div>
  );
};
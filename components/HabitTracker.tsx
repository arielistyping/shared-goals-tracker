import React, { useState } from 'react';
import { Habit, GoalType } from '../types';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { Check, Edit2, Trash2 } from 'lucide-react';

interface HabitTrackerProps {
  habits: Habit[];
  onUpdateLog: (habitId: string, date: string, value: number) => void;
  onDeleteHabit: (habitId: string) => void;
  currentUserRole: 'ME' | 'PARTNER';
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onUpdateLog, onDeleteHabit, currentUserRole }) => {
  const today = new Date();
  const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 1 }); // Monday
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startOfCurrentWeek, i));

  // Filter Logic (Same as Goals)
  const displayHabits = habits.filter(h => {
    if (h.type === 'SHARED') return true;
    if (currentUserRole === 'ME') return h.type === 'INDIVIDUAL_ME';
    if (currentUserRole === 'PARTNER') return h.type === 'INDIVIDUAL_PARTNER';
    return false;
  });

  if (displayHabits.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          Daily Habits
          <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
            Week of {format(startOfCurrentWeek, 'MMM d')}
          </span>
        </h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-white text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-4 py-3 font-medium w-1/3 min-w-[200px]">Habit</th>
              {weekDays.map(day => (
                <th key={day.toString()} className="px-2 py-3 font-medium text-center min-w-[50px]">
                  <div className={`flex flex-col items-center ${isSameDay(day, today) ? 'text-indigo-600 font-bold' : ''}`}>
                    <span className="text-xs uppercase">{format(day, 'EEE')}</span>
                    <span className="text-xs">{format(day, 'd')}</span>
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayHabits.map(habit => (
              <HabitRow 
                key={habit.id} 
                habit={habit} 
                weekDays={weekDays} 
                onUpdateLog={onUpdateLog}
                onDelete={() => onDeleteHabit(habit.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface HabitRowProps {
  habit: Habit;
  weekDays: Date[];
  onUpdateLog: (id: string, date: string, val: number) => void;
  onDelete: () => void;
}

const HabitRow: React.FC<HabitRowProps> = ({ habit, weekDays, onUpdateLog, onDelete }) => {
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  const getStatusColor = (val: number) => {
    if (val >= habit.target) return 'bg-emerald-500 border-emerald-500 text-white'; // Hit Target
    if (val >= habit.floor) return 'bg-amber-400 border-amber-400 text-white'; // Hit Floor
    return 'bg-white border-slate-200 text-slate-300 hover:border-slate-300'; // Missed
  };

  const handleCellClick = (dateStr: string, currentVal: number) => {
    // If it's a simple checkbox style (unit is 'check' or generic), just toggle
    if (habit.unit === 'check' || habit.target === 1) {
      const newVal = currentVal >= habit.target ? 0 : habit.target;
      onUpdateLog(habit.id, dateStr, newVal);
    } else {
      // It's numeric (minutes, pages), open input
      setEditingDate(dateStr);
      setInputValue(currentVal > 0 ? currentVal.toString() : '');
    }
  };

  const submitValue = () => {
    if (editingDate) {
      const val = parseFloat(inputValue);
      onUpdateLog(habit.id, editingDate, isNaN(val) ? 0 : val);
      setEditingDate(null);
    }
  };

  return (
    <tr className="group hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3">
        <div className="font-medium text-slate-800">{habit.title}</div>
        <div className="text-xs text-slate-500 flex gap-2">
            <span>Floor: {habit.floor} {habit.unit}</span>
            <span className="text-slate-300">|</span>
            <span>Target: {habit.target} {habit.unit}</span>
        </div>
      </td>
      {weekDays.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const log = habit.logs.find(l => l.date === dateStr);
        const value = log ? log.value : 0;
        const isEditing = editingDate === dateStr;

        return (
          <td key={dateStr} className="px-2 py-3 text-center">
            {isEditing ? (
              <input 
                autoFocus
                type="number"
                className="w-12 text-center text-xs border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={submitValue}
                onKeyDown={(e) => e.key === 'Enter' && submitValue()}
              />
            ) : (
              <button 
                onClick={() => handleCellClick(dateStr, value)}
                className={`w-8 h-8 rounded-full border flex items-center justify-center mx-auto transition-all duration-200 ${getStatusColor(value)}`}
              >
                {value >= habit.floor ? (
                   habit.unit === 'check' ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold">{value}</span>
                ) : (
                   <span className="opacity-0 group-hover:opacity-100 text-[10px] text-slate-300">+</span>
                )}
              </button>
            )}
          </td>
        );
      })}
      <td className="px-4 py-3 text-right">
        <button 
            onClick={onDelete}
            className="text-slate-300 hover:text-rose-500 transition-colors"
            title="Delete Habit"
        >
            <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};

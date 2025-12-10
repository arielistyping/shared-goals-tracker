import React, { useState, useEffect } from 'react';
import { Goal, GoalType, GoalCategory, Habit } from '../types';
import { X, Wand2, Loader2, Settings, Plus, Trash2, Repeat } from 'lucide-react';
import { suggestGoalBreakdown } from '../services/geminiService';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveGoal: (goal: Omit<Goal, 'id' | 'checkIns' | 'currentProgress' | 'isCompleted'>) => void;
  onSaveHabit: (habit: Omit<Habit, 'id' | 'logs'>) => void;
  currentUserRole: 'ME' | 'PARTNER';
  categories: string[];
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
  goalToEdit?: Goal | null;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({ 
  isOpen, 
  onClose, 
  onSaveGoal,
  onSaveHabit,
  currentUserRole,
  categories,
  onAddCategory,
  onDeleteCategory,
  goalToEdit
}) => {
  // Mode: Goal vs Habit
  const [entryType, setEntryType] = useState<'GOAL' | 'HABIT'>('GOAL');

  // Shared Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Personal Growth');
  const [type, setType] = useState<GoalType>('SHARED');

  // Goal Fields
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Habit Fields
  const [unit, setUnit] = useState('minutes');
  const [floor, setFloor] = useState<number>(15);
  const [target, setTarget] = useState<number>(30);
  
  // Category management state
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (goalToEdit) {
        setEntryType('GOAL');
        setTitle(goalToEdit.title);
        setDescription(goalToEdit.description);
        setCategory(goalToEdit.category);
        setType(goalToEdit.type);
        setTargetDate(goalToEdit.targetDate);
      } else {
        // Reset for new entry
        setTitle('');
        setDescription('');
        setCategory(categories[0] || 'Personal Growth');
        setType('SHARED');
        setTargetDate('2026-12-31');
        // Habit defaults
        setUnit('minutes');
        setFloor(15);
        setTarget(30);
      }
      setIsManagingCategories(false);
    }
  }, [isOpen, goalToEdit, categories]);

  if (!isOpen) return null;

  const handleSuggest = async () => {
    if (!title) return;
    setIsSuggesting(true);
    const milestones = await suggestGoalBreakdown(title);
    if (milestones.length > 0) {
        setDescription(prev => (prev ? prev + '\n\n' : '') + "Milestones:\n" + milestones.map(m => `- ${m}`).join('\n'));
    }
    setIsSuggesting(false);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setCategory(newCategoryName.trim());
      setNewCategoryName('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (entryType === 'GOAL') {
        onSaveGoal({
            title,
            description,
            category,
            type,
            targetDate,
        });
    } else {
        onSaveHabit({
            title,
            category,
            type,
            unit,
            floor,
            target
        });
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold text-slate-800">{goalToEdit ? 'Edit Goal' : 'Create New'}</h2>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
               <X className="w-6 h-6" />
             </button>
          </div>

          {!goalToEdit && (
              <div className="flex p-1 bg-slate-100 rounded-lg">
                  <button 
                    type="button"
                    onClick={() => setEntryType('GOAL')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${entryType === 'GOAL' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Long-term Goal
                  </button>
                  <button 
                    type="button"
                    onClick={() => setEntryType('HABIT')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${entryType === 'HABIT' ? 'bg-white shadow text-teal-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Repeat className="w-3 h-3" />
                    Daily Habit
                  </button>
              </div>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{entryType === 'GOAL' ? 'Goal Title' : 'Habit Name'}</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder={entryType === 'GOAL' ? "e.g., Save $20,000" : "e.g., Read before bed"}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <button 
                  type="button"
                  onClick={() => setIsManagingCategories(!isManagingCategories)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <Settings className="w-3 h-3" />
                  {isManagingCategories ? 'Done' : 'Manage'}
                </button>
              </div>
              
              {!isManagingCategories ? (
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GoalCategory)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  {!categories.includes(category) && <option value={category}>{category}</option>}
                </select>
              ) : (
                <div className="border border-slate-200 rounded-lg p-2 bg-slate-50 space-y-2">
                   <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="New..."
                        className="w-full text-xs px-2 py-1 border border-slate-300 rounded"
                        onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory(e)}
                      />
                      <button 
                        type="button"
                        onClick={handleCreateCategory}
                        className="bg-teal-500 text-white p-1 rounded hover:bg-teal-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                   </div>
                   <div className="max-h-32 overflow-y-auto space-y-1">
                      {categories.map(c => (
                        <div key={c} className="flex justify-between items-center bg-white px-2 py-1 rounded border border-slate-200 text-xs">
                           <span className="truncate">{c}</span>
                           <button 
                             type="button"
                             onClick={() => onDeleteCategory(c)}
                             className="text-slate-400 hover:text-red-500"
                           >
                             <Trash2 className="w-3 h-3" />
                           </button>
                        </div>
                      ))}
                   </div>
                </div>
              )}
            </div>
            
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Ownership</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as GoalType)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="SHARED">Shared (Both)</option>
                <option value="INDIVIDUAL_ME">Mine ({currentUserRole === 'ME' ? 'Me' : 'Partner'})</option>
                <option value="INDIVIDUAL_PARTNER">His/Hers ({currentUserRole === 'ME' ? 'Partner' : 'Me'})</option>
              </select>
            </div>
          </div>

          {/* GOAL SPECIFIC FIELDS */}
          {entryType === 'GOAL' && (
            <>
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label className="block text-sm font-medium text-slate-700">Description / Milestones</label>
                        <button 
                            type="button"
                            onClick={handleSuggest}
                            disabled={!title || isSuggesting}
                            className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                        >
                            {isSuggesting ? <Loader2 className="w-3 h-3 animate-spin"/> : <Wand2 className="w-3 h-3"/>}
                            AI Suggest Milestones
                        </button>
                    </div>
                    <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-24 resize-none"
                    placeholder="What does success look like?"
                    />
                </div>
            </>
          )}

          {/* HABIT SPECIFIC FIELDS */}
          {entryType === 'HABIT' && (
             <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
                   <select
                        value={unit}
                        onChange={(e) => {
                            setUnit(e.target.value);
                            if(e.target.value === 'check') {
                                setFloor(1);
                                setTarget(1);
                            } else {
                                setFloor(15);
                                setTarget(30);
                            }
                        }}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                   >
                        <option value="minutes">Minutes</option>
                        <option value="pages">Pages</option>
                        <option value="times">Times</option>
                        <option value="check">Checkmark (Yes/No)</option>
                   </select>
                </div>
                {unit !== 'check' && (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Floor (Min)</label>
                            <input 
                                type="number" 
                                value={floor}
                                onChange={(e) => setFloor(Number(e.target.value))}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Acceptable minimum for a busy day.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Target (Ideal)</label>
                            <input 
                                type="number" 
                                value={target}
                                onChange={(e) => setTarget(Number(e.target.value))}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Goal for a normal day.</p>
                        </div>
                    </div>
                )}
             </div>
          )}

          <div className="pt-4 flex justify-end gap-3">
             <button 
               type="button" 
               onClick={onClose}
               className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors"
             >
               Cancel
             </button>
             <button 
               type="submit"
               className={`px-6 py-2 text-white rounded-lg font-medium transition-all shadow-sm ${entryType === 'HABIT' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-slate-900 hover:bg-slate-800'}`}
             >
               {goalToEdit ? 'Save Changes' : (entryType === 'HABIT' ? 'Create Habit' : 'Create Goal')}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

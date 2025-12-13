import React, { useState, useEffect } from 'react';
import { CheckIn, Goal, GoalType, Habit, TodoItem } from './types';
import { Dashboard } from './components/Dashboard';
import { GoalCard } from './components/GoalCard';
import { CheckInModal } from './components/CheckInModal';
import { AddGoalModal } from './components/AddGoalModal';
import { WelcomeModal } from './components/WelcomeModal';
import { HabitTracker } from './components/HabitTracker';
import { SharedTodoList } from './components/SharedTodoList';
import { WeekPicker } from './components/WeekPicker';
import { Plus, LayoutDashboard, Target, UserCircle, Users } from 'lucide-react';
import { startOfWeek, addWeeks, subWeeks, format, parseISO } from 'date-fns';

const MOCK_GOALS: Goal[] = [
  {
    id: '1',
    title: 'Visit Japan for 2 Weeks',
    description: 'Save $8000 and plan itinerary for Tokyo, Kyoto, and Osaka.',
    category: 'Travel',
    type: 'SHARED',
    targetDate: '2026-10-01',
    currentProgress: 25,
    isCompleted: false,
    checkIns: [
        { id: 'c1', date: '2025-01-10', progressUpdate: 10, note: 'Opened the savings account!', mood: 'great', aiFeedback: 'Fantastic start! Taking that first concrete step is often the hardest.' },
        { id: 'c2', date: '2025-01-17', progressUpdate: 15, note: 'Put in $500 this month.', mood: 'good' }
    ]
  },
  {
    id: '2',
    title: 'Run a Half Marathon',
    description: 'Follow the training plan and complete the race in under 2.5 hours.',
    category: 'Health',
    type: 'INDIVIDUAL_ME',
    targetDate: '2026-05-15',
    currentProgress: 40,
    isCompleted: false,
    checkIns: []
  },
  {
    id: '3',
    title: 'Read 24 Books',
    description: 'Read 2 books per month.',
    category: 'Personal Growth',
    type: 'INDIVIDUAL_PARTNER',
    targetDate: '2026-12-31',
    currentProgress: 10,
    isCompleted: false,
    checkIns: []
  }
];

const MOCK_HABITS: Habit[] = [
    {
        id: 'h1',
        title: 'Morning Yoga',
        category: 'Health',
        type: 'SHARED',
        unit: 'minutes',
        floor: 10,
        target: 20,
        logs: [
            { date: new Date().toISOString().split('T')[0], value: 15 } // Logged today as Floor hit
        ]
    }
];

// Need to ensure mock todos have a date
const CURRENT_WEEK_MONDAY = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
const MOCK_TODOS: TodoItem[] = [
  { id: 't1', text: 'Buy flight tickets', isCompleted: false, createdAt: new Date().toISOString(), weekDate: CURRENT_WEEK_MONDAY },
  { id: 't2', text: 'Renew passports', isCompleted: true, createdAt: new Date().toISOString(), weekDate: CURRENT_WEEK_MONDAY }
];

const DEFAULT_CATEGORIES = ['Health', 'Finance', 'Career', 'Relationship', 'Personal Growth', 'Travel'];

export default function App() {
  // Global Week State
  const [selectedDate, setSelectedDate] = useState(new Date());
  const currentWeekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const currentWeekStartStr = format(currentWeekStart, 'yyyy-MM-dd');

  // Initialize Goals
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('us2026_goals');
    return saved ? JSON.parse(saved) : MOCK_GOALS;
  });

  // Initialize Habits
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('us2026_habits');
    return saved ? JSON.parse(saved) : MOCK_HABITS;
  });

  // Initialize Todos
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    const saved = localStorage.getItem('us2026_todos');
    const parsed = saved ? JSON.parse(saved) : MOCK_TODOS;
    
    // Migration for existing data that might lack weekDate
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return parsed.map((t: any) => ({
      ...t,
      weekDate: t.weekDate || format(startOfWeek(parseISO(t.createdAt), { weekStartsOn: 1 }), 'yyyy-MM-dd')
    }));
  });

  // Initialize Categories
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('us2026_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'goals'>('goals');
  
  // User State
  const [currentUserRole, setCurrentUserRole] = useState<'ME' | 'PARTNER' | null>(null);

  // Modal states
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  
  // Selection states
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('us2026_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('us2026_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('us2026_todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('us2026_categories', JSON.stringify(categories));
  }, [categories]);

  // Week Navigation
  const handleNextWeek = () => setSelectedDate(addWeeks(selectedDate, 1));
  const handlePrevWeek = () => setSelectedDate(subWeeks(selectedDate, 1));
  const handleJumpToday = () => setSelectedDate(new Date());

  const handleOpenCheckIn = (goalId: string) => {
    setSelectedGoalId(goalId);
    setIsCheckInModalOpen(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };

  const handleOpenNewGoal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(true);
  };

  const handleSaveCheckIn = (goalId: string, update: CheckIn, newProgress: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          currentProgress: newProgress,
          checkIns: [...g.checkIns, update],
          isCompleted: newProgress >= 100
        };
      }
      return g;
    }));
  };

  const handleSaveGoal = (goalData: Omit<Goal, 'id' | 'checkIns' | 'currentProgress' | 'isCompleted'>) => {
    if (editingGoal) {
      // Update existing goal
      setGoals(prev => prev.map(g => 
        g.id === editingGoal.id 
          ? { ...g, ...goalData } // Keep ID, progress, checkIns
          : g
      ));
    } else {
      // Create new goal
      const newGoal: Goal = {
        ...goalData,
        id: Date.now().toString(),
        currentProgress: 0,
        checkIns: [],
        isCompleted: false
      };
      setGoals([...goals, newGoal]);
    }
  };

  const handleSaveHabit = (habitData: Omit<Habit, 'id' | 'logs'>) => {
      const newHabit: Habit = {
          ...habitData,
          id: 'h' + Date.now().toString(),
          logs: []
      };
      setHabits([...habits, newHabit]);
  };

  const handleUpdateHabitLog = (habitId: string, date: string, value: number) => {
      setHabits(prev => prev.map(h => {
          if (h.id !== habitId) return h;
          
          // Remove existing log for that date if exists
          const otherLogs = h.logs.filter(l => l.date !== date);
          
          // If value is 0, we effectively just remove it (unless we want to track explicit 0s, but usually 0 means no log)
          if (value === 0) {
              return { ...h, logs: otherLogs };
          }

          return { ...h, logs: [...otherLogs, { date, value }] };
      }));
  };

  const handleDeleteHabit = (id: string) => {
      if (window.confirm("Delete this habit?")) {
        setHabits(prev => prev.filter(h => h.id !== id));
      }
  };

  // Todo Handlers
  const handleAddTodo = (text: string) => {
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text,
      isCompleted: false,
      createdAt: new Date().toISOString(),
      weekDate: currentWeekStartStr // Associate with currently selected week
    };
    setTodos([newTodo, ...todos]);
  };

  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
    ));
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleAddCategory = (category: string) => {
    if (category && !categories.includes(category)) {
      setCategories([...categories, category]);
    }
  };

  const handleDeleteCategory = (category: string) => {
    setCategories(categories.filter(c => c !== category));
  };
  
  // Filter Logic
  const sharedGoals = goals.filter(g => g.type === 'SHARED');

  const myIndividualGoals = goals.filter(g => {
    if (currentUserRole === 'ME') return g.type === 'INDIVIDUAL_ME';
    if (currentUserRole === 'PARTNER') return g.type === 'INDIVIDUAL_PARTNER';
    return false;
  });

  const partnerIndividualGoals = goals.filter(g => {
    if (currentUserRole === 'ME') return g.type === 'INDIVIDUAL_PARTNER';
    if (currentUserRole === 'PARTNER') return g.type === 'INDIVIDUAL_ME';
    return false;
  });

  // Filter Todos by selected Week
  const currentWeekTodos = todos.filter(t => t.weekDate === currentWeekStartStr);

  if (!currentUserRole) {
    return <WelcomeModal onSelect={setCurrentUserRole} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm shadow-indigo-200">Us</div>
             <span className="font-bold text-slate-800 text-lg hidden sm:block">2026 Goals</span>
          </div>

          <div className="flex items-center gap-4">
             {/* User Indicator */}
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
                <span className="text-xs font-medium text-slate-500">You are:</span>
                <span className={`text-sm font-bold ${currentUserRole === 'ME' ? 'text-rose-600' : 'text-blue-600'}`}>
                    {currentUserRole === 'ME' ? 'Me' : 'Him'}
                </span>
                <button 
                  onClick={() => setCurrentUserRole(null)} 
                  className="ml-1 p-1 hover:bg-slate-200 rounded-full text-slate-400 transition-colors"
                  title="Switch User"
                >
                    <UserCircle className="w-4 h-4" />
                </button>
             </div>
             
             <button 
                onClick={handleOpenNewGoal}
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full sm:px-4 sm:py-2 sm:rounded-lg flex items-center gap-2 shadow-sm transition-all"
             >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline font-medium">New</span>
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 animate-in slide-in-from-bottom-2 duration-500">
        
        {/* Navigation Tabs */}
        <div className="flex gap-6 mb-8 border-b border-slate-200">
           <button 
             onClick={() => setActiveTab('goals')}
             className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 ${activeTab === 'goals' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
           >
             <Target className="w-4 h-4" />
             Goals & Habits
           </button>
           <button 
             onClick={() => setActiveTab('dashboard')}
             className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 ${activeTab === 'dashboard' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
           >
             <LayoutDashboard className="w-4 h-4" />
             Analytics
           </button>
        </div>

        {activeTab === 'dashboard' ? (
           <Dashboard goals={goals} />
        ) : (
           <div className="space-y-10">
              
              {/* Week Picker for Daily Operations */}
              <WeekPicker 
                currentWeekStart={currentWeekStart}
                onNext={handleNextWeek}
                onPrev={handlePrevWeek}
                onToday={handleJumpToday}
              />

              {/* 0. Habit Tracker */}
              <HabitTracker 
                habits={habits} 
                weekStart={currentWeekStart}
                onUpdateLog={handleUpdateHabitLog} 
                onDeleteHabit={handleDeleteHabit}
                currentUserRole={currentUserRole}
              />

              {/* 0.5. Shared To-Do List */}
              <SharedTodoList 
                todos={currentWeekTodos}
                onAdd={handleAddTodo}
                onToggle={handleToggleTodo}
                onDelete={handleDeleteTodo}
              />

              {/* 1. Shared Goals Section */}
              <section>
                 <div className="flex items-center gap-2 mb-4">
                     <div className="bg-purple-100 text-purple-700 p-2 rounded-lg">
                        <Users className="w-5 h-5 text-purple-600" />
                     </div>
                     <div>
                        <h2 className="text-xl font-bold text-slate-800">Our Shared Goals</h2>
                        <p className="text-sm text-slate-500">Goals we are crushing together</p>
                     </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sharedGoals.map(goal => (
                        <GoalCard 
                          key={goal.id} 
                          goal={goal} 
                          onCheckIn={handleOpenCheckIn} 
                          onEdit={handleEditGoal}
                          currentUserRole={currentUserRole}
                        />
                    ))}
                    {sharedGoals.length === 0 && (
                        <div className="col-span-1 md:col-span-2 text-center py-8 bg-white rounded-xl border-2 border-dashed border-slate-200">
                           <p className="text-slate-400 font-medium text-sm">No shared goals yet.</p>
                        </div>
                    )}
                 </div>
              </section>

              {/* 2. My Individual Goals */}
              <section>
                 <div className="flex items-center gap-2 mb-4">
                     <div className="bg-rose-100 text-rose-700 p-2 rounded-lg">
                        <Target className="w-5 h-5 text-rose-600" />
                     </div>
                     <div>
                        <h2 className="text-xl font-bold text-slate-800">My Personal Goals</h2>
                        <p className="text-sm text-slate-500">Focus on your individual growth</p>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myIndividualGoals.map(goal => (
                        <GoalCard 
                          key={goal.id} 
                          goal={goal} 
                          onCheckIn={handleOpenCheckIn}
                          onEdit={handleEditGoal}
                          currentUserRole={currentUserRole}
                        />
                    ))}
                    {myIndividualGoals.length === 0 && (
                        <div className="col-span-1 md:col-span-2 text-center py-6 bg-slate-50 rounded-xl border border-slate-100">
                           <p className="text-slate-400 text-sm">You haven't set any personal goals yet.</p>
                        </div>
                    )}
                 </div>
              </section>

              {/* 3. Partner's Individual Goals */}
              <section className="opacity-80 hover:opacity-100 transition-opacity">
                 <div className="flex items-center gap-2 mb-4">
                     <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                        <UserCircle className="w-5 h-5" />
                     </div>
                     <div>
                        <h2 className="text-xl font-bold text-slate-700">Partner's Goals</h2>
                        <p className="text-sm text-slate-400">Support them in their journey</p>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {partnerIndividualGoals.map(goal => (
                        <GoalCard 
                          key={goal.id} 
                          goal={goal} 
                          onCheckIn={handleOpenCheckIn}
                          onEdit={handleEditGoal}
                          currentUserRole={currentUserRole}
                        />
                    ))}
                    {partnerIndividualGoals.length === 0 && (
                        <div className="col-span-1 md:col-span-2 text-center py-6 bg-slate-50 rounded-xl border border-slate-100">
                           <p className="text-slate-400 text-sm">Partner hasn't set any personal goals yet.</p>
                        </div>
                    )}
                 </div>
              </section>
           </div>
        )}
      </main>

      {/* Modals */}
      <AddGoalModal 
        isOpen={isGoalModalOpen} 
        onClose={() => setIsGoalModalOpen(false)} 
        onSaveGoal={handleSaveGoal}
        onSaveHabit={handleSaveHabit}
        currentUserRole={currentUserRole}
        categories={categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        goalToEdit={editingGoal}
      />
      
      <CheckInModal 
        isOpen={isCheckInModalOpen}
        onClose={() => setIsCheckInModalOpen(false)}
        onSave={handleSaveCheckIn}
        goal={goals.find(g => g.id === selectedGoalId) || null}
        currentUser={currentUserRole === 'ME' ? 'Wife' : 'Husband'}
      />

    </div>
  );
}
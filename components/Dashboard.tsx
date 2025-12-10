import React from 'react';
import { Goal } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Target, TrendingUp, CheckCircle2, Layers } from 'lucide-react';
import { ProgressBar } from './ui/ProgressBar';

interface DashboardProps {
  goals: Goal[];
}

export const Dashboard: React.FC<DashboardProps> = ({ goals }) => {
  // 1. Calculate High Level Metrics
  const completedGoals = goals.filter(g => g.currentProgress >= 100).length;
  const avgProgress = goals.length > 0 
    ? Math.round(goals.reduce((acc, curr) => acc + curr.currentProgress, 0) / goals.length) 
    : 0;
  
  // 2. Prepare Category Data
  const categories = Array.from(new Set(goals.map(g => g.category)));
  const categoryData = categories.map(cat => {
    const catGoals = goals.filter(g => g.category === cat);
    const avg = Math.round(catGoals.reduce((acc, g) => acc + g.currentProgress, 0) / catGoals.length);
    return { name: cat, progress: avg, count: catGoals.length };
  }).sort((a, b) => b.progress - a.progress); // Sort by highest progress

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#3b82f6'];

  // 3. Helper to get progress color
  const getProgressColorClass = (val: number) => {
    if (val >= 100) return 'bg-emerald-500';
    if (val >= 50) return 'bg-indigo-500';
    return 'bg-slate-400';
  };

  return (
    <div className="space-y-6 mb-12 animate-in fade-in duration-500">
      
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                <Target className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Total Goals</p>
                <p className="text-2xl font-bold text-slate-800">{goals.length}</p>
            </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
                <TrendingUp className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Avg. Progress</p>
                <p className="text-2xl font-bold text-slate-800">{avgProgress}%</p>
            </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Completed</p>
                <p className="text-2xl font-bold text-slate-800">{completedGoals}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart: Progress by Category */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="flex items-center gap-2 mb-6">
                <Layers className="w-5 h-5 text-slate-400" />
                <h3 className="font-bold text-slate-800">Progress by Category</h3>
             </div>
             
             <div className="h-[250px] w-full">
                {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis 
                                dataKey="name" 
                                type="category" 
                                width={100} 
                                tick={{ fontSize: 12, fill: '#64748b' }} 
                                interval={0}
                            />
                            <Tooltip 
                                cursor={{ fill: 'transparent' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="progress" radius={[0, 4, 4, 0]} barSize={24}>
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                        No category data available
                    </div>
                )}
             </div>
          </div>

          {/* List: Individual Goal Health */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
             <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-slate-400" />
                <h3 className="font-bold text-slate-800">Goal Health Snapshot</h3>
             </div>
             
             <div className="flex-1 overflow-y-auto max-h-[250px] pr-2 space-y-4 custom-scrollbar">
                {goals.length === 0 ? (
                    <p className="text-slate-400 text-sm">No goals tracked yet.</p>
                ) : (
                    goals.sort((a,b) => b.currentProgress - a.currentProgress).map(goal => (
                        <div key={goal.id} className="group">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-sm font-medium text-slate-700 truncate max-w-[70%]">{goal.title}</span>
                                <span className="text-xs font-bold text-slate-500">{goal.currentProgress}%</span>
                            </div>
                            <ProgressBar 
                                progress={goal.currentProgress} 
                                className="h-2 bg-slate-100" 
                                colorClass={getProgressColorClass(goal.currentProgress)} 
                            />
                            <div className="flex justify-between mt-1">
                                <span className="text-[10px] text-slate-400 uppercase tracking-wider">{goal.category}</span>
                                {goal.checkIns.length > 0 && (
                                     <span className="text-[10px] text-slate-400">
                                        Last: {new Date(goal.checkIns[goal.checkIns.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
                                     </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
             </div>
          </div>

      </div>
    </div>
  );
};
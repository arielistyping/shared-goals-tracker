import React, { useState } from 'react';
import { TodoItem } from '../types';
import { CheckSquare, Plus, Trash2, Check } from 'lucide-react';

interface SharedTodoListProps {
  todos: TodoItem[];
  onAdd: (text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const SharedTodoList: React.FC<SharedTodoListProps> = ({ todos, onAdd, onToggle, onDelete }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  const activeTodos = todos.filter(t => !t.isCompleted).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const completedTodos = todos.filter(t => t.isCompleted).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      <div className="p-4 bg-amber-50 border-b border-amber-100 flex justify-between items-center">
        <h3 className="font-bold text-amber-900 flex items-center gap-2">
          <CheckSquare className="w-5 h-5" />
          Quick Tasks
        </h3>
        <span className="text-xs font-medium text-amber-700 bg-white/50 px-2 py-1 rounded-full border border-amber-100">
          Shared List
        </span>
      </div>

      <div className="p-4">
        {/* Input Area */}
        <form onSubmit={handleSubmit} className="relative mb-6">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add groceries, chores, or reminders..."
            className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-2 top-2 p-1.5 bg-amber-500 text-white rounded-md hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {/* List Area */}
        <div className="space-y-1">
          {activeTodos.length === 0 && completedTodos.length === 0 && (
            <div className="text-center py-6 text-slate-400 text-sm">
              No tasks yet. Enjoy the free time!
            </div>
          )}

          {activeTodos.map(todo => (
            <div key={todo.id} className="group flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
              <div className="flex items-center gap-3 flex-1">
                <button
                  onClick={() => onToggle(todo.id)}
                  className="w-5 h-5 rounded border border-slate-300 flex items-center justify-center hover:border-amber-500 text-white transition-all"
                >
                </button>
                <span className="text-slate-700">{todo.text}</span>
              </div>
              <button
                onClick={() => onDelete(todo.id)}
                className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Completed Items */}
          {completedTodos.length > 0 && (
            <>
              <div className="py-2">
                 <div className="h-px bg-slate-100 w-full"></div>
              </div>
              {completedTodos.map(todo => (
                <div key={todo.id} className="group flex items-center justify-between p-3 rounded-lg opacity-60 hover:opacity-100 transition-all">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => onToggle(todo.id)}
                      className="w-5 h-5 rounded border border-amber-500 bg-amber-500 flex items-center justify-center text-white"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-500 line-through decoration-slate-400">{todo.text}</span>
                  </div>
                  <button
                    onClick={() => onDelete(todo.id)}
                    className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
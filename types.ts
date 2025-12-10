export type GoalType = 'SHARED' | 'INDIVIDUAL_ME' | 'INDIVIDUAL_PARTNER';

export type GoalCategory = string;

export interface CheckIn {
  id: string;
  date: string;
  progressUpdate: number; // 0-100
  note: string;
  mood: 'great' | 'good' | 'neutral' | 'struggling';
  aiFeedback?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  type: GoalType;
  targetDate: string;
  currentProgress: number; // 0-100
  checkIns: CheckIn[];
  isCompleted: boolean;
}

export interface HabitLog {
  date: string; // ISO Date YYYY-MM-DD
  value: number;
}

export interface Habit {
  id: string;
  title: string;
  category: GoalCategory;
  type: GoalType;
  unit: string; // e.g., 'minutes', 'pages', 'check'
  floor: number; // Minimum acceptable
  target: number; // Ideal target
  logs: HabitLog[];
}

export interface User {
  name: string;
  role: 'ME' | 'PARTNER';
}
export type StreakDayStatus =
  | 'active'
  | 'recovery'
  | 'protected'
  | 'missed'
  | 'pending'
  | 'future';

export interface StreakDay {
  date: string;
  status: StreakDayStatus;
  activities: string[];
}

export interface StreakMilestone {
  id: string;
  days: number;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  protectionCredits: number;
  protectedDates: string[];
  todayCompleted: boolean;
  days: StreakDay[];
  milestones: StreakMilestone[];
}

export const STREAK_CONFIG = {
  daysPerProtection: 7,
  maxProtectionCredits: 2,
} as const;

export const STREAK_MILESTONES = [
  {
    id: 'streak-3',
    days: 3,
    title: 'First Spark',
    description: 'Maintain a 3-day streak.',
  },
  {
    id: 'streak-7',
    days: 7,
    title: 'Momentum Builder',
    description: 'Maintain a 7-day streak.',
  },
  {
    id: 'streak-14',
    days: 14,
    title: 'Habit Maker',
    description: 'Maintain a 14-day streak.',
  },
  {
    id: 'streak-30',
    days: 30,
    title: 'Consistency Champion',
    description: 'Maintain a 30-day streak.',
  },
  {
    id: 'streak-60',
    days: 60,
    title: 'Unstoppable',
    description: 'Maintain a 60-day streak.',
  },
  {
    id: 'streak-100',
    days: 100,
    title: 'PaceFold Legend',
    description: 'Maintain a 100-day streak.',
  },
] as const;
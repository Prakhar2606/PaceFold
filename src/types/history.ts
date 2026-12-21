import type {
    WorkoutSessionResult,
} from '@/types/session';

export type WorkoutHistoryRecord =
  WorkoutSessionResult;

export interface DailyActivity {
  date: string;
  label: string;
  workouts: number;
  durationSeconds: number;
  completedSets: number;
  isToday: boolean;
}

export interface WorkoutAnalytics {
  totalWorkouts: number;
  completedWorkouts: number;
  partialWorkouts: number;
  totalDurationSeconds: number;
  totalReps: number;
  totalSets: number;
  totalHoldSeconds: number;
  currentStreak: number;
  longestStreak: number;
  weeklyWorkouts: number;
  weeklyDurationSeconds: number;
  weeklyActivity: DailyActivity[];
}
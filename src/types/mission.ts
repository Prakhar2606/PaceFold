export type MissionPeriod = 'daily' | 'weekly';

export type MissionId =
  | 'daily-workout'
  | 'daily-meals'
  | 'daily-hydration'
  | 'daily-recovery'
  | 'perfect-day'
  | 'weekly-workout'
  | 'weekly-nutrition'
  | 'weekly-hydration';

export interface MissionDefinition {
  id: MissionId;
  title: string;
  description: string;
  period: MissionPeriod;
  xp: number;
}

export interface MissionProgress {
  mission: MissionDefinition;
  eventId: string;
  current: number;
  target: number;
  percentage: number;
  completed: boolean;
  rewarded: boolean;
}

export interface MissionDashboard {
  date: string;
  weekStart: string;
  weekEnd: string;
  isRestDay: boolean;
  dailyMissions: MissionProgress[];
  weeklyMissions: MissionProgress[];
  dailyCompleted: number;
  dailyTotal: number;
  weeklyCompleted: number;
  weeklyTotal: number;
  dailyPercentage: number;
  earnedXP: number;
}
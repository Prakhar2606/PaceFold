export interface WaterEntry {
  id: string;
  date: string;
  amountMl: number;
  createdAt: string;
}

export interface HydrationSettings {
  dailyGoalMl: number;
}

export interface HydrationSummary {
  date: string;
  consumedMl: number;
  targetMl: number;
  remainingMl: number;
  percentage: number;
  entries: WaterEntry[];
  goalCompleted: boolean;
}

export const DEFAULT_WATER_GOAL = 2000;

export const QUICK_WATER_AMOUNTS = [
  150,
  250,
  500,
];
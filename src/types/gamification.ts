export type RewardType =
  | 'workout'
  | 'partial-workout'
  | 'meal'
  | 'hydration'
  | 'recovery'
  | 'challenge'
  | 'achievement';

export interface XPTransaction {

  id: string;

  eventId: string;

  type: RewardType;

  title: string;

  xp: number;

  date: string;

  createdAt: string;
}

export interface RewardEvent {

  eventId: string;

  type: RewardType;

  title: string;

  date: string;
}

export interface LevelProgress {

  level: number;

  rank: string;

  totalXP: number;

  currentLevelXP: number;

  requiredXP: number;

  remainingXP: number;

  nextLevelXP: number;

  percentage: number;
}

export interface RewardResult {

  success: boolean;

  earnedXP: number;

  levelUp: boolean;

  previousLevel: number;

  currentLevel: number;

  message: string;
}

export const XP_REWARDS:
  Record<RewardType, number> = {

    workout: 100,

    'partial-workout': 25,

    meal: 10,

    hydration: 25,

    recovery: 30,

    challenge: 150,

    achievement: 50,
  };
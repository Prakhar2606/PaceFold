export type AchievementTier =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'legendary';

export type AchievementCategory =
  | 'workout'
  | 'nutrition'
  | 'hydration'
  | 'consistency'
  | 'level'
  | 'special';

export type AchievementMetric =
  | 'completedWorkouts'
  | 'completedSets'
  | 'totalReps'
  | 'trainingMinutes'
  | 'loggedMeals'
  | 'nutritionDays'
  | 'completeNutritionDays'
  | 'hydrationDays'
  | 'activeDays'
  | 'longestStreak'
  | 'baseXP'
  | 'baseLevel'
  | 'balancedDays';

export type AchievementStats =
  Record<AchievementMetric, number>;

export interface Achievement {

  id: string;

  name: string;

  description: string;

  category: AchievementCategory;

  tier: AchievementTier;

  metric: AchievementMetric;

  target: number;

  xp: number;
}

export interface AchievementProgress {

  achievement: Achievement;

  currentValue: number;

  percentage: number;

  unlocked: boolean;

  unlockedAt: string | null;
}

export const ACHIEVEMENT_TIER_XP:
  Record<AchievementTier, number> = {

    bronze: 50,

    silver: 100,

    gold: 150,

    legendary: 250,
  };

export const ACHIEVEMENT_TIER_COLORS:
  Record<AchievementTier, string> = {

    bronze: '#CD9969',

    silver: '#C0C0C0',

    gold: '#FACC15',

    legendary: '#A99BE8',
  };
import {
    ACHIEVEMENT_TIER_XP,
    type Achievement,
    type AchievementCategory,
    type AchievementMetric,
    type AchievementTier,
} from '@/types/achievement';

function createAchievement(

  id: string,

  name: string,

  description: string,

  category: AchievementCategory,

  tier: AchievementTier,

  metric: AchievementMetric,

  target: number

): Achievement {

  return {

    id,

    name,

    description,

    category,

    tier,

    metric,

    target,

    xp: ACHIEVEMENT_TIER_XP[tier],
  };
}

export const ACHIEVEMENTS: Achievement[] = [

  // WORKOUT ACHIEVEMENTS (8)

  createAchievement(
    'first-workout',
    'First Workout',
    'Complete your first workout.',
    'workout',
    'bronze',
    'completedWorkouts',
    1
  ),

  createAchievement(
    'getting-stronger',
    'Getting Stronger',
    'Complete 5 workouts.',
    'workout',
    'bronze',
    'completedWorkouts',
    5
  ),

  createAchievement(
    'iron-warrior',
    'Iron Warrior',
    'Complete 10 workouts.',
    'workout',
    'silver',
    'completedWorkouts',
    10
  ),

  createAchievement(
    'training-master',
    'Training Master',
    'Complete 50 workouts.',
    'workout',
    'gold',
    'completedWorkouts',
    50
  ),

  createAchievement(
    'century-club',
    'Century Club',
    'Complete 100 workouts.',
    'workout',
    'legendary',
    'completedWorkouts',
    100
  ),

  createAchievement(
    'rep-machine',
    'Rep Machine',
    'Complete 500 repetitions.',
    'workout',
    'silver',
    'totalReps',
    500
  ),

  createAchievement(
    'set-master',
    'Set Master',
    'Complete 100 exercise sets.',
    'workout',
    'silver',
    'completedSets',
    100
  ),

  createAchievement(
    'dedicated-athlete',
    'Dedicated Athlete',
    'Record 600 minutes of workout sessions.',
    'workout',
    'gold',
    'trainingMinutes',
    600
  ),

  // NUTRITION ACHIEVEMENTS (5)

  createAchievement(
    'fuel-starter',
    'Fuel Starter',
    'Log your first meal.',
    'nutrition',
    'bronze',
    'loggedMeals',
    1
  ),

  createAchievement(
    'food-explorer',
    'Food Explorer',
    'Log 10 meals.',
    'nutrition',
    'bronze',
    'loggedMeals',
    10
  ),

  createAchievement(
    'nutrition-warrior',
    'Nutrition Warrior',
    'Track meals on 7 different days.',
    'nutrition',
    'silver',
    'nutritionDays',
    7
  ),

  createAchievement(
    'fuel-master',
    'Fuel Master',
    'Log 100 meals.',
    'nutrition',
    'gold',
    'loggedMeals',
    100
  ),

  createAchievement(
    'mindful-eater',
    'Mindful Eater',
    'Log all four meal categories on 15 days.',
    'nutrition',
    'gold',
    'completeNutritionDays',
    15
  ),

  // HYDRATION ACHIEVEMENTS (5)

  createAchievement(
    'water-starter',
    'Water Starter',
    'Reach your first hydration goal.',
    'hydration',
    'bronze',
    'hydrationDays',
    1
  ),

  createAchievement(
    'stay-hydrated',
    'Stay Hydrated',
    'Reach your hydration goal on 3 days.',
    'hydration',
    'bronze',
    'hydrationDays',
    3
  ),

  createAchievement(
    'hydration-hero',
    'Hydration Hero',
    'Reach your hydration goal on 7 days.',
    'hydration',
    'silver',
    'hydrationDays',
    7
  ),

  createAchievement(
    'aqua-master',
    'Aqua Master',
    'Reach your hydration goal on 30 days.',
    'hydration',
    'gold',
    'hydrationDays',
    30
  ),

  createAchievement(
    'hydration-legend',
    'Hydration Legend',
    'Reach your hydration goal on 100 days.',
    'hydration',
    'legendary',
    'hydrationDays',
    100
  ),

  // CONSISTENCY ACHIEVEMENTS (5)

  createAchievement(
    'first-steps',
    'First Steps',
    'Record a rewarded activity.',
    'consistency',
    'bronze',
    'activeDays',
    1
  ),

  createAchievement(
    'building-habits',
    'Building Habits',
    'Record activities on 7 different days.',
    'consistency',
    'silver',
    'activeDays',
    7
  ),

  createAchievement(
    'on-fire',
    'On Fire',
    'Maintain a 7-day activity streak.',
    'consistency',
    'silver',
    'longestStreak',
    7
  ),

  createAchievement(
    'consistency-king',
    'Consistency King',
    'Maintain a 30-day activity streak.',
    'consistency',
    'gold',
    'longestStreak',
    30
  ),

  createAchievement(
    'unstoppable',
    'Unstoppable',
    'Record activities on 100 different days.',
    'consistency',
    'legendary',
    'activeDays',
    100
  ),

  // XP & LEVEL ACHIEVEMENTS (5)

  createAchievement(
    'xp-starter',
    'XP Starter',
    'Earn 100 activity XP.',
    'level',
    'bronze',
    'baseXP',
    100
  ),

  createAchievement(
    'rising-star',
    'Rising Star',
    'Earn 500 activity XP.',
    'level',
    'silver',
    'baseXP',
    500
  ),

  createAchievement(
    'challenger',
    'Challenger',
    'Reach Level 5 using activity XP.',
    'level',
    'silver',
    'baseLevel',
    5
  ),

  createAchievement(
    'elite-athlete',
    'Elite Athlete',
    'Reach Level 10 using activity XP.',
    'level',
    'gold',
    'baseLevel',
    10
  ),

  createAchievement(
    'pacefold-legend',
    'PaceFold Legend',
    'Earn 25000 activity XP.',
    'level',
    'legendary',
    'baseXP',
    25000
  ),

  // SPECIAL ACHIEVEMENTS (2)

  createAchievement(
    'balanced-life',
    'Balanced Life',
    'Log a meal, complete a workout and reach your hydration goal on the same day.',
    'special',
    'silver',
    'balancedDays',
    1
  ),

  createAchievement(
    'lifestyle-master',
    'Lifestyle Master',
    'Complete 10 balanced activity days.',
    'special',
    'legendary',
    'balancedDays',
    10
  ),
];

export function getAchievementById(
  id: string
): Achievement | undefined {

  return ACHIEVEMENTS.find(
    achievement => achievement.id === id
  );
}
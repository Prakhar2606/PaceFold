
export type FitnessGoal =
  | 'fat-loss'
  | 'muscle-gain'
  | 'lean'
  | 'healthy';

export type Gender =
  | 'male'
  | 'female'
  | 'other'
  | 'prefer-not-to-say';

export type FitnessLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active';

export type Equipment =
  | 'none'
  | 'dumbbells'
  | 'home-gym'
  | 'full-gym';

export interface FitnessProfile {
  name: string;
  goal: FitnessGoal | null;
  gender: Gender | null;
  age: number;
  height: number;
  weight: number;
  targetWeight: number;
  fitnessLevel: FitnessLevel;
  activityLevel: ActivityLevel;
  equipment: Equipment;
  workoutMinutes: number;
  workoutDays: number;
}

export interface FitnessPlan {
  bmi: number;
  weeklyWorkoutMinutes: number;
  workoutDays: number;
  workoutMinutes: number;
  planName: string;
  description: string;
}

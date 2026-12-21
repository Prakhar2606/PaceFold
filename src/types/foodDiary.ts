import type {
    MacroNutrients,
} from '@/types/nutrition';

export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'snacks'
  | 'dinner';

export interface FoodDiaryEntry {

  id: string;

  foodId: string;

  foodName: string;

  mealType: MealType;

  date: string;

  quantity: number;

  servingUnit: string;

  nutrients: MacroNutrients;

  createdAt: string;

  updatedAt: string;
}

export interface CreateFoodDiaryEntry {

  foodId: string;

  foodName: string;

  mealType: MealType;

  date: string;

  quantity: number;

  servingUnit: string;

  nutrients: MacroNutrients;
}

export interface UpdateFoodDiaryEntry {

  quantity?: number;

  mealType?: MealType;

  date?: string;

  nutrients?: MacroNutrients;
}

export interface MealSummary {

  mealType: MealType;

  entries: FoodDiaryEntry[];

  totalCalories: number;

  totalProtein: number;

  totalCarbohydrates: number;

  totalFat: number;
}

export interface DailyNutritionSummary {

  date: string;

  totalCalories: number;

  totalProtein: number;

  totalCarbohydrates: number;

  totalFat: number;

  totalEntries: number;

  meals: MealSummary[];
}

export const MEAL_TYPES: MealType[] = [
  'breakfast',
  'lunch',
  'snacks',
  'dinner',
];

export const MEAL_LABELS: Record<
  MealType,
  string
> = {

  breakfast: 'Breakfast',

  lunch: 'Lunch',

  snacks: 'Snacks',

  dinner: 'Dinner',
};
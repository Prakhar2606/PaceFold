export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'snacks'
  | 'dinner';

export type DietPreference =
  | 'vegetarian'
  | 'vegan'
  | 'eggetarian'
  | 'non-vegetarian'
  | 'no-preference';

export type NutritionTargetMode =
  | 'automatic'
  | 'custom';

export interface MacroNutrients {

  calories: number;

  protein: number;

  carbohydrates: number;

  fat: number;
}

export interface NutritionTargets
  extends MacroNutrients {

  waterMl: number;
}

export interface NutritionPlan {

  bmr: number;

  tdee: number;

  bmi: number;

  activityMultiplier: number;

  calorieAdjustment: number;

  targets: NutritionTargets;

  planName: string;

  description: string;

  warnings: string[];

  createdAt: string;
}

export interface FoodItem {

  id: string;

  name: string;

  category: string;

  servingSize: number;

  servingUnit: string;

  nutrients: MacroNutrients;

  isVegetarian: boolean;

  isVegan: boolean;

  containsEgg: boolean;
}

export interface FoodLogEntry {

  id: string;

  foodId: string;

  foodName: string;

  mealType: MealType;

  quantity: number;

  servingUnit: string;

  nutrients: MacroNutrients;

  date: string;

  createdAt: string;
}

export interface DailyNutritionSummary {

  date: string;

  consumed: MacroNutrients;

  targets: NutritionTargets;

  remainingCalories: number;

  waterConsumedMl: number;

  entries: FoodLogEntry[];
}

export const EMPTY_NUTRIENTS: MacroNutrients = {

  calories: 0,

  protein: 0,

  carbohydrates: 0,

  fat: 0,
};
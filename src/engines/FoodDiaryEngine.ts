import {
    MEAL_TYPES,
    type DailyNutritionSummary,
    type FoodDiaryEntry,

    type MealSummary,
    type MealType,
} from '@/types/foodDiary';

import type {
    MacroNutrients,
} from '@/types/nutrition';

export class FoodDiaryEngine {

  private static round(
    value: number
  ): number {

    return Number(value.toFixed(1));
  }

  public static getLocalDate(
    date: Date = new Date()
  ): string {

    const year =
      date.getFullYear();

    const month =
      String(date.getMonth() + 1)
        .padStart(2, '0');

    const day =
      String(date.getDate())
        .padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  public static shiftDate(

    date: string,

    days: number

  ): string {

    const [year, month, day] =
      date.split('-').map(Number);

    const result = new Date(

      year,

      month - 1,

      day,

      12
    );

    result.setDate(
      result.getDate() + days
    );

    return this.getLocalDate(result);
  }

  public static formatDate(
    date: string
  ): string {

    const today =
      this.getLocalDate();

    const yesterday =
      this.shiftDate(today, -1);

    if (date === today) {
      return 'Today';
    }

    if (date === yesterday) {
      return 'Yesterday';
    }

    const [year, month, day] =
      date.split('-').map(Number);

    return new Date(

      year,

      month - 1,

      day,

      12

    ).toLocaleDateString('en-IN', {

      weekday: 'short',

      day: 'numeric',

      month: 'short',

      year: 'numeric',
    });
  }

  public static calculateTotals(

    entries: FoodDiaryEntry[]

  ): MacroNutrients {

    const totals = entries.reduce(

      (result, entry) => ({

        calories:
          result.calories +
          entry.nutrients.calories,

        protein:
          result.protein +
          entry.nutrients.protein,

        carbohydrates:
          result.carbohydrates +
          entry.nutrients.carbohydrates,

        fat:
          result.fat +
          entry.nutrients.fat,
      }),

      {

        calories: 0,

        protein: 0,

        carbohydrates: 0,

        fat: 0,
      }
    );

    return {

      calories:
        this.round(totals.calories),

      protein:
        this.round(totals.protein),

      carbohydrates:
        this.round(totals.carbohydrates),

      fat:
        this.round(totals.fat),
    };
  }

  public static getMealSummary(

    entries: FoodDiaryEntry[],

    mealType: MealType

  ): MealSummary {

    const mealEntries =
      entries.filter(
        entry =>
          entry.mealType === mealType
      );

    const totals =
      this.calculateTotals(mealEntries);

    return {

      mealType,

      entries: mealEntries,

      totalCalories: totals.calories,

      totalProtein: totals.protein,

      totalCarbohydrates:
        totals.carbohydrates,

      totalFat: totals.fat,
    };
  }

  public static getDailySummary(

    date: string,

    entries: FoodDiaryEntry[]

  ): DailyNutritionSummary {

    const dailyEntries =
      entries.filter(
        entry => entry.date === date
      );

    const totals =
      this.calculateTotals(dailyEntries);

    const meals = MEAL_TYPES.map(

      mealType =>
        this.getMealSummary(
          dailyEntries,
          mealType
        )
    );

    return {

      date,

      totalCalories: totals.calories,

      totalProtein: totals.protein,

      totalCarbohydrates:
        totals.carbohydrates,

      totalFat: totals.fat,

      totalEntries: dailyEntries.length,

      meals,
    };
  }

  public static calculateProgress(

    consumed: number,

    target: number

  ): number {

    if (
      !Number.isFinite(consumed) ||
      !Number.isFinite(target) ||
      target <= 0
    ) {

      return 0;
    }

    return Math.max(

      0,

      Math.min(
        consumed / target,
        1
      )
    );
  }

  public static calculateRemaining(

    consumed: number,

    target: number

  ): number {

    if (
      !Number.isFinite(consumed) ||
      !Number.isFinite(target)
    ) {

      return 0;
    }

    return this.round(
      target - consumed
    );
  }

  public static recalculatePortion(

    entry: FoodDiaryEntry,

    newQuantity: number

  ): MacroNutrients {

    if (
      !Number.isFinite(newQuantity) ||
      newQuantity <= 0 ||
      entry.quantity <= 0
    ) {

      throw new Error(
        'Invalid portion quantity.'
      );
    }

    const multiplier =
      newQuantity / entry.quantity;

    return {

      calories:
        this.round(
          entry.nutrients.calories *
          multiplier
        ),

      protein:
        this.round(
          entry.nutrients.protein *
          multiplier
        ),

      carbohydrates:
        this.round(
          entry.nutrients.carbohydrates *
          multiplier
        ),

      fat:
        this.round(
          entry.nutrients.fat *
          multiplier
        ),
    };
  }
}
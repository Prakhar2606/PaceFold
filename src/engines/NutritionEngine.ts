import type {
    ActivityLevel,
    FitnessProfile,
} from '@/types/fitness';

import type {
    FoodItem,
    MacroNutrients,
    NutritionPlan,

    NutritionTargets,
} from '@/types/nutrition';

const ACTIVITY_MULTIPLIERS:
  Record<ActivityLevel, number> = {

    sedentary: 1.2,

    light: 1.375,

    moderate: 1.55,

    active: 1.725,
  };

export class NutritionEngine {

  constructor(
    private readonly profile: FitnessProfile
  ) {}

  // ==========================
  // VALIDATE PROFILE
  // ==========================

  public validateProfile(): boolean {

    const {
      age,
      height,
      weight,
    } = this.profile;

    return (

      Number.isFinite(age) &&

      Number.isFinite(height) &&

      Number.isFinite(weight) &&

      age >= 18 && age <= 100 &&

      height >= 100 && height <= 250 &&

      weight >= 30 && weight <= 350

    );
  }

  // ==========================
  // BMI CALCULATION
  // ==========================

  public calculateBMI(): number {

    if (!this.validateProfile()) {
      return 0;
    }

    const heightInMeters =
      this.profile.height / 100;

    const bmi =
      this.profile.weight /
      (heightInMeters * heightInMeters);

    return Number(bmi.toFixed(1));
  }

  // ==========================
  // BMR CALCULATION
  // ==========================

  public calculateBMR(): number {

    if (!this.validateProfile()) {
      return 0;
    }

    const {
      weight,
      height,
      age,
      gender,
    } = this.profile;

    const base =

      10 * weight +

      6.25 * height -

      5 * age;

    let adjustment = -78;

    if (gender === 'male') {

      adjustment = 5;

    } else if (gender === 'female') {

      adjustment = -161;
    }

    return Math.round(
      base + adjustment
    );
  }

  // ==========================
  // ACTIVITY MULTIPLIER
  // ==========================

  public getActivityMultiplier(): number {

    return (

      ACTIVITY_MULTIPLIERS[
        this.profile.activityLevel
      ] ?? 1.2

    );
  }

  // ==========================
  // TDEE CALCULATION
  // ==========================

  public calculateTDEE(): number {

    return Math.round(

      this.calculateBMR() *

      this.getActivityMultiplier()

    );
  }

  // ==========================
  // GOAL BASED CALORIES
  // ==========================

  public calculateCalorieTarget(): number {

    if (!this.validateProfile()) {
      return 0;
    }

    const tdee = this.calculateTDEE();

    const bmi = this.calculateBMI();

    let multiplier = 1;

    switch (this.profile.goal) {

      case 'fat-loss':

        multiplier = 0.85;

        break;

      case 'muscle-gain':

        multiplier = 1.10;

        break;

      case 'lean':

        multiplier = 0.90;

        break;

      case 'healthy':

      default:

        multiplier = 1;

        break;
    }

    // Avoid automatic calorie deficits
    // for underweight profiles.

    if (bmi < 18.5 && multiplier < 1) {

      multiplier = 1;
    }

    const estimatedCalories =
      tdee * multiplier;

    // Conservative application guardrail.
    // Not an individualized medical minimum.

    const minimumCalories =
      this.profile.gender === 'female'
        ? 1200
        : 1500;

    return Math.max(

      minimumCalories,

      Math.round(
        estimatedCalories / 10
      ) * 10

    );
  }

  // ==========================
  // PROTEIN TARGET
  // ==========================

  public calculateProtein(
    calories: number
  ): number {

    let proteinPerKg = 1.6;

    if (
      this.profile.goal === 'healthy' ||
      this.profile.goal === null
    ) {

      proteinPerKg = 1.2;
    }

    const protein = Math.round(

      this.profile.weight *
      proteinPerKg

    );

    // Limit automatic protein allocation
    // to 35% of daily energy.

    const maximumProtein =
      Math.floor(
        (calories * 0.35) / 4
      );

    return Math.max(

      0,

      Math.min(
        protein,
        maximumProtein
      )

    );
  }

  // ==========================
  // FAT TARGET
  // ==========================

  public calculateFat(
    calories: number
  ): number {

    const fatCalories =
      calories * 0.30;

    return Math.round(
      fatCalories / 9
    );
  }

  // ==========================
  // CARBOHYDRATE TARGET
  // ==========================

  public calculateCarbohydrates(

    calories: number,

    protein: number,

    fat: number

  ): number {

    const proteinCalories =
      protein * 4;

    const fatCalories =
      fat * 9;

    const remainingCalories =

      calories -

      proteinCalories -

      fatCalories;

    return Math.max(

      0,

      Math.round(
        remainingCalories / 4
      )

    );
  }

  // ==========================
  // WATER TARGET
  // ==========================

  public calculateWaterTarget(): number {

    if (!this.validateProfile()) {
      return 0;
    }

    const estimatedWater =
      this.profile.weight * 30;

    const roundedWater =

      Math.round(
        estimatedWater / 250
      ) * 250;

    // Initial configurable drinking-water goal.

    return Math.max(

      1500,

      Math.min(
        3000,
        roundedWater
      )

    );
  }

  // ==========================
  // GENERATE TARGETS
  // ==========================

  public generateTargets(): NutritionTargets {

    if (!this.validateProfile()) {

      throw new Error(
        'Invalid fitness profile.'
      );
    }

    const calories =
      this.calculateCalorieTarget();

    const protein =
      this.calculateProtein(calories);

    const fat =
      this.calculateFat(calories);

    const carbohydrates =
      this.calculateCarbohydrates(

        calories,

        protein,

        fat

      );

    return {

      calories,

      protein,

      carbohydrates,

      fat,

      waterMl:
        this.calculateWaterTarget(),
    };
  }

  // ==========================
  // PLAN NAME
  // ==========================

  public getPlanName(): string {

    switch (this.profile.goal) {

      case 'fat-loss':

        return 'Balanced Fat Loss';

      case 'muscle-gain':

        return 'Muscle Fuel';

      case 'lean':

        return 'Lean Nutrition';

      case 'healthy':

        return 'Everyday Balance';

      default:

        return 'Nutrition Foundation';
    }
  }

  // ==========================
  // PLAN DESCRIPTION
  // ==========================

  public getDescription(): string {

    switch (this.profile.goal) {

      case 'fat-loss':

        return 'A balanced starting plan designed to support gradual fat loss and muscle maintenance.';

      case 'muscle-gain':

        return 'A nutrition plan designed to support resistance training, recovery and muscle growth.';

      case 'lean':

        return 'Balanced energy and protein targets to support training and gradual body composition changes.';

      default:

        return 'Balanced nutrition targets designed to support your everyday activity and general wellness.';
    }
  }

  // ==========================
  // SAFETY WARNINGS
  // ==========================

  public getWarnings(): string[] {

    const warnings: string[] = [];

    const bmi = this.calculateBMI();

    if (

      bmi < 18.5 &&

      (
        this.profile.goal === 'fat-loss' ||
        this.profile.goal === 'lean'
      )

    ) {

      warnings.push(

        'An automatic calorie deficit has been disabled because your BMI is below 18.5.'

      );
    }

    if (

      this.profile.gender !== 'male' &&

      this.profile.gender !== 'female'

    ) {

      warnings.push(

        'Your BMR uses the midpoint of two equation estimates because a specific equation category was not selected.'

      );
    }

    if (

      this.profile.goal === 'fat-loss' &&

      this.calculateCalorieTarget() >=
        this.calculateTDEE()

    ) {

      warnings.push(

        'A calorie deficit could not be generated within the current application guardrails.'

      );
    }

    warnings.push(

      'Nutrition targets are estimates for generally healthy adults. Pregnancy, breastfeeding, medical conditions and prescribed diets require individualized guidance.'

    );

    return warnings;
  }

  // ==========================
  // COMPLETE NUTRITION PLAN
  // ==========================

  public generatePlan(): NutritionPlan {

    if (!this.validateProfile()) {

      throw new Error(
        'Complete your fitness profile first.'
      );
    }

    const tdee =
      this.calculateTDEE();

    const targets =
      this.generateTargets();

    return {

      bmr: this.calculateBMR(),

      tdee,

      bmi: this.calculateBMI(),

      activityMultiplier:
        this.getActivityMultiplier(),

      calorieAdjustment:
        targets.calories - tdee,

      targets,

      planName:
        this.getPlanName(),

      description:
        this.getDescription(),

      warnings:
        this.getWarnings(),

      createdAt:
        new Date().toISOString(),
    };
  }

  // ==========================
  // FOOD PORTION CALCULATOR
  // ==========================

  public static calculateFoodNutrition(

    food: FoodItem,

    quantity: number

  ): MacroNutrients {

    if (

      !Number.isFinite(quantity) ||

      quantity <= 0 ||

      !Number.isFinite(food.servingSize) ||

      food.servingSize <= 0

    ) {

      throw new Error(
        'Invalid food quantity.'
      );
    }

    const multiplier =
      quantity / food.servingSize;

    return {

      calories: Math.round(

        food.nutrients.calories *
        multiplier

      ),

      protein: Number(

        (
          food.nutrients.protein *
          multiplier
        ).toFixed(1)

      ),

      carbohydrates: Number(

        (
          food.nutrients.carbohydrates *
          multiplier
        ).toFixed(1)

      ),

      fat: Number(

        (
          food.nutrients.fat *
          multiplier
        ).toFixed(1)

      ),
    };
  }

  // ==========================
  // COMBINE NUTRIENTS
  // ==========================

  public static sumNutrients(

    items: MacroNutrients[]

  ): MacroNutrients {

    const totals = items.reduce(

      (total, item) => ({

        calories:
          total.calories + item.calories,

        protein:
          total.protein + item.protein,

        carbohydrates:
          total.carbohydrates +
          item.carbohydrates,

        fat:
          total.fat + item.fat,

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
        Math.round(totals.calories),

      protein:
        Number(totals.protein.toFixed(1)),

      carbohydrates:
        Number(
          totals.carbohydrates.toFixed(1)
        ),

      fat:
        Number(totals.fat.toFixed(1)),
    };
  }

  // ==========================
  // CALORIE PROGRESS
  // ==========================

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

      Math.round(
        (consumed / target) * 100
      )

    );
  }
}
import type {
    FitnessProfile,
} from '@/types/fitness';

export interface ProfileValidationResult {
  valid: boolean;
  errors: string[];
}

export interface ProfileChangeResult {
  hasChanges: boolean;
  workoutChanged: boolean;
  nutritionChanged: boolean;
  changedFields: (keyof FitnessProfile)[];
}

export class ProfileUpdateEngine {

  private readonly originalProfile: FitnessProfile;

  constructor(profile: FitnessProfile) {
    this.originalProfile = { ...profile };
  }

  // ==============================
  // VALIDATE PROFILE
  // ==============================

  public validate(
    profile: FitnessProfile
  ): ProfileValidationResult {

    const errors: string[] = [];

    if (
      profile.name.trim().length < 2 ||
      profile.name.trim().length > 60
    ) {
      errors.push(
        'Enter a name between 2 and 60 characters.'
      );
    }

    if (
      !Number.isInteger(profile.age) ||
      profile.age < 18 ||
      profile.age > 100
    ) {
      errors.push(
        'Age must be between 18 and 100 years.'
      );
    }

    if (
      !Number.isFinite(profile.height) ||
      profile.height < 100 ||
      profile.height > 250
    ) {
      errors.push(
        'Height must be between 100 and 250 cm.'
      );
    }

    if (
      !Number.isFinite(profile.weight) ||
      profile.weight < 30 ||
      profile.weight > 350
    ) {
      errors.push(
        'Weight must be between 30 and 350 kg.'
      );
    }

    if (
      !Number.isFinite(profile.targetWeight) ||
      profile.targetWeight < 30 ||
      profile.targetWeight > 350
    ) {
      errors.push(
        'Enter a valid target weight.'
      );
    }

    if (!profile.goal) {
      errors.push(
        'Please select your fitness goal.'
      );
    }

    if (!profile.gender) {
      errors.push(
        'Please select your gender preference.'
      );
    }

    if (
      !Number.isInteger(profile.workoutDays) ||
      profile.workoutDays < 2 ||
      profile.workoutDays > 6
    ) {
      errors.push(
        'Select between 2 and 6 workout days.'
      );
    }

    if (
      ![15, 20, 30, 45, 60].includes(
        profile.workoutMinutes
      )
    ) {
      errors.push(
        'Select a valid workout duration.'
      );
    }

    const targetBMI =
      this.calculateBMI(
        profile.targetWeight,
        profile.height
      );

    if (targetBMI > 0 && targetBMI < 18.5) {
      errors.push(
        'Your target weight falls below the supported healthy BMI range. Please review your target with a healthcare professional.'
      );
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // ==============================
  // CALCULATE BMI
  // ==============================

  public calculateBMI(
    weight: number,
    height: number
  ): number {

    if (
      !Number.isFinite(weight) ||
      !Number.isFinite(height) ||
      weight <= 0 ||
      height <= 0
    ) {
      return 0;
    }

    const heightInMeters = height / 100;

    return Number(
      (
        weight /
        (heightInMeters * heightInMeters)
      ).toFixed(1)
    );
  }

  // ==============================
  // DETECT PROFILE CHANGES
  // ==============================

  public detectChanges(
    updatedProfile: FitnessProfile
  ): ProfileChangeResult {

    const keys = Object.keys(
      this.originalProfile
    ) as (keyof FitnessProfile)[];

    const changedFields = keys.filter(
      key =>
        this.originalProfile[key] !==
        updatedProfile[key]
    );

    // Matches existing WorkoutStore signature
    const workoutFields:
      (keyof FitnessProfile)[] = [

        'goal',
        'age',
        'height',
        'weight',
        'targetWeight',
        'fitnessLevel',
        'activityLevel',
        'equipment',
        'workoutMinutes',
        'workoutDays',
      ];

    const nutritionFields:
      (keyof FitnessProfile)[] = [

        'age',
        'gender',
        'height',
        'weight',
        'targetWeight',
        'goal',
        'activityLevel',
      ];

    return {
      hasChanges: changedFields.length > 0,

      workoutChanged: changedFields.some(
        key => workoutFields.includes(key)
      ),

      nutritionChanged: changedFields.some(
        key => nutritionFields.includes(key)
      ),

      changedFields,
    };
  }
}
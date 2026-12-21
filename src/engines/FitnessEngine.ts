
import {
    FitnessPlan,
    FitnessProfile,
} from '@/types/fitness';

export class FitnessEngine {
  private profile: FitnessProfile;

  constructor(profile: FitnessProfile) {
    this.profile = profile;
  }

  public calculateBMI(): number {
    const heightInMeters =
      this.profile.height / 100;

    if (
      heightInMeters <= 0 ||
      this.profile.weight <= 0
    ) {
      return 0;
    }

    const bmi =
      this.profile.weight /
      (heightInMeters * heightInMeters);

    return Number(bmi.toFixed(1));
  }

  public getPlanName(): string {
    switch (this.profile.goal) {
      case 'fat-loss':
        return 'Fat Burn Evolution';

      case 'muscle-gain':
        return 'Strength Builder';

      case 'lean':
        return 'Lean Transformation';

      case 'healthy':
        return 'Everyday Wellness';

      default:
        return 'Fitness Foundation';
    }
  }

  public getDescription(): string {
    switch (this.profile.goal) {
      case 'fat-loss':
        return 'Build consistent movement and sustainable fitness habits.';

      case 'muscle-gain':
        return 'Develop strength through progressive resistance training.';

      case 'lean':
        return 'Combine strength, mobility and cardiovascular fitness.';

      case 'healthy':
        return 'Improve daily movement, flexibility and overall fitness.';

      default:
        return 'Start building a healthier lifestyle.';
    }
  }

  public generatePlan(): FitnessPlan {
    return {
      bmi: this.calculateBMI(),

      weeklyWorkoutMinutes:
        this.profile.workoutMinutes *
        this.profile.workoutDays,

      workoutDays:
        this.profile.workoutDays,

      workoutMinutes:
        this.profile.workoutMinutes,

      planName: this.getPlanName(),

      description: this.getDescription(),
    };
  }
}

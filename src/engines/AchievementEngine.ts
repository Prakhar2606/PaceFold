import {
    ACHIEVEMENTS,
} from '@/data/achievements';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

import type {
    Achievement,
    AchievementProgress,
    AchievementStats,
} from '@/types/achievement';

import type {
    XPTransaction,
} from '@/types/gamification';

import type {
    WorkoutHistoryRecord,
} from '@/types/history';

export class AchievementEngine {

  constructor(

    private readonly records:
      WorkoutHistoryRecord[],

    private readonly transactions:
      XPTransaction[]

  ) {}

  private getActivityTransactions():
    XPTransaction[] {

    return this.transactions.filter(

      transaction =>

        transaction.type !== 'achievement'
    );
  }

  private getLongestStreak(
    dates: string[]
  ): number {

    const sorted = [...new Set(dates)].sort();

    if (sorted.length === 0) {

      return 0;
    }

    let longest = 1;

    let current = 1;

    for (let i = 1; i < sorted.length; i++) {

      const previous = new Date(
        `${sorted[i - 1]}T00:00:00Z`
      ).getTime();

      const next = new Date(
        `${sorted[i]}T00:00:00Z`
      ).getTime();

      const difference =
        (next - previous) / 86400000;

      if (difference === 1) {

        current++;

      } else {

        current = 1;
      }

      longest = Math.max(longest, current);
    }

    return longest;
  }

  public getStats(): AchievementStats {

    const activities =
      this.getActivityTransactions();

    const completedWorkouts =
      this.records.filter(
        record =>
          record.status === 'completed' &&
          record.completedSets > 0
      );

    const meals = activities.filter(
      transaction =>
        transaction.type === 'meal'
    );

    const hydration = activities.filter(
      transaction =>
        transaction.type === 'hydration'
    );

    const activeDates = new Set(
      activities.map(
        transaction => transaction.date
      )
    );

    const nutritionDates = new Set(
      meals.map(
        transaction => transaction.date
      )
    );

    const hydrationDates = new Set(
      hydration.map(
        transaction => transaction.date
      )
    );

    const mealsByDate =
      new Map<string, Set<string>>();

    meals.forEach(meal => {

      const ids =
        mealsByDate.get(meal.date) ??
        new Set<string>();

      ids.add(meal.eventId);

      mealsByDate.set(meal.date, ids);
    });

    const completeNutritionDays =

      [...mealsByDate.values()].filter(
        ids => ids.size >= 4
      ).length;

    const completedWorkoutDates =
      new Set<string>();

    completedWorkouts.forEach(record => {

      const finishedAt =
        new Date(record.finishedAt);

      if (
        Number.isFinite(finishedAt.getTime())
      ) {

        completedWorkoutDates.add(

          GamificationEngine.getLocalDate(
            finishedAt
          )
        );
      }
    });

    const balancedDays =

      [...completedWorkoutDates].filter(
        date =>

          nutritionDates.has(date) &&

          hydrationDates.has(date)
      ).length;

    const baseXP = activities.reduce(
      (total, transaction) =>
        total + transaction.xp,
      0
    );

    return {

      completedWorkouts:
        completedWorkouts.length,

      completedSets:

        this.records.reduce(
          (total, record) =>
            total + record.completedSets,
          0
        ),

      totalReps:

        this.records.reduce(
          (total, record) =>
            total + record.totalReps,
          0
        ),

      trainingMinutes:

        Math.floor(

          this.records.reduce(
            (total, record) =>
              total + record.durationSeconds,
            0
          ) / 60
        ),

      loggedMeals: meals.length,

      nutritionDays: nutritionDates.size,

      completeNutritionDays,

      hydrationDays: hydrationDates.size,

      activeDays: activeDates.size,

      longestStreak:

        this.getLongestStreak(
          [...activeDates]
        ),

      baseXP,

      baseLevel:

        GamificationEngine.getLevel(baseXP),

      balancedDays,
    };
  }

  public getProgress():
    AchievementProgress[] {

    const stats = this.getStats();

    const unlockedTransactions = new Map(

      this.transactions

        .filter(
          transaction =>
            transaction.type === 'achievement'
        )

        .map(transaction => [

          transaction.eventId,

          transaction,

        ] as const)
    );

    return ACHIEVEMENTS.map(achievement => {

      const transaction =
        unlockedTransactions.get(

          `achievement-${achievement.id}`
        );

      const unlocked = Boolean(transaction);

      const currentValue =

        unlocked

          ? achievement.target

          : Math.min(

              achievement.target,

              Math.max(
                0,
                stats[achievement.metric]
              )
            );

      return {

        achievement,

        currentValue,

        percentage: Math.min(

          100,

          Math.round(

            currentValue /
              achievement.target * 100
          )
        ),

        unlocked,

        unlockedAt:
          transaction?.createdAt ?? null,
      };
    });
  }

  public getNewlyEligibleAchievements():
    Achievement[] {

    return this.getProgress()

      .filter(progress =>

        !progress.unlocked &&

        progress.currentValue >=
          progress.achievement.target
      )

      .map(progress => progress.achievement);
  }

  public getUnlockedCount(): number {

    return this.getProgress().filter(
      progress => progress.unlocked
    ).length;
  }

  public getAchievementXP(): number {

    return this.transactions

      .filter(
        transaction =>
          transaction.type === 'achievement'
      )

      .reduce(
        (total, transaction) =>
          total + transaction.xp,
        0
      );
  }
}
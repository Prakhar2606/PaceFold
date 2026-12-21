import type {
    XPTransaction,
} from '@/types/gamification';

import type {
    WorkoutHistoryRecord,
} from '@/types/history';

import type {
    WeeklyWorkoutPlan,
} from '@/types/workout';

import type {
    MissionDashboard,
    MissionId,
    MissionProgress,
} from '@/types/mission';

import {
    createMissionEventId,
    getMissionById,
} from '@/data/missions';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

export class MissionEngine {

  constructor(
    private readonly transactions: XPTransaction[],
    private readonly records: WorkoutHistoryRecord[],
    private readonly weeklyPlan: WeeklyWorkoutPlan | null,
    private readonly now: Date = new Date()
  ) {}

  public static getLocalDate(
    date: Date = new Date()
  ): string {

    return GamificationEngine.getLocalDate(date);
  }

  public static shiftDate(
    date: string,
    days: number
  ): string {

    const value = new Date(
      `${date}T12:00:00`
    );

    value.setDate(
      value.getDate() + days
    );

    return MissionEngine.getLocalDate(value);
  }

  public static getWeekStart(
    now: Date = new Date()
  ): string {

    const monday = new Date(now);

    const index =
      (monday.getDay() + 6) % 7;

    monday.setDate(
      monday.getDate() - index
    );

    return MissionEngine.getLocalDate(monday);
  }

  private getToday(): string {

    return MissionEngine.getLocalDate(this.now);
  }

  private isRestDay(): boolean {

    const index =
      (this.now.getDay() + 6) % 7;

    return this.weeklyPlan
      ?.days[index]
      ?.isRestDay ?? false;
  }

  private getWorkoutDates(
    start: string,
    end: string
  ): Set<string> {

    const dates = new Set<string>();

    for (const record of this.records) {

      if (
        record.status !== 'completed' ||
        record.completedSets <= 0
      ) {
        continue;
      }

      const finishedAt =
        new Date(record.finishedAt);

      if (!Number.isFinite(finishedAt.getTime())) {
        continue;
      }

      const date =
        MissionEngine.getLocalDate(finishedAt);

      if (date >= start && date <= end) {

        dates.add(date);
      }
    }

    return dates;
  }

  private getActivityDates(
    type: 'meal' | 'hydration' | 'recovery',
    start: string,
    end: string
  ): Set<string> {

    return new Set(

      this.transactions
        .filter(transaction =>
          transaction.type === type &&
          transaction.xp > 0 &&
          transaction.date >= start &&
          transaction.date <= end
        )
        .map(transaction => transaction.date)
    );
  }

  private getDailyMealCount(
    date: string
  ): number {

    return new Set(

      this.transactions
        .filter(transaction =>
          transaction.type === 'meal' &&
          transaction.date === date &&
          transaction.xp > 0
        )
        .map(transaction => transaction.eventId)

    ).size;
  }

  private createProgress(
    id: MissionId,
    current: number,
    target: number,
    periodKey: string
  ): MissionProgress {

    const mission = getMissionById(id);

    if (!mission) {

      throw new Error(
        `Mission not found: ${id}`
      );
    }

    const eventId =
      createMissionEventId(id, periodKey);

    const rewarded =
      this.transactions.some(
        transaction =>
          transaction.eventId === eventId &&
          transaction.type === 'challenge'
      );

    const safeTarget = Math.max(1, target);

    const safeCurrent = rewarded

      ? safeTarget

      : Math.min(
          safeTarget,
          Math.max(0, current)
        );

    return {

      mission,

      eventId,

      current: safeCurrent,

      target: safeTarget,

      percentage: Math.round(
        safeCurrent / safeTarget * 100
      ),

      completed:
        safeCurrent >= safeTarget,

      rewarded,
    };
  }

  public generate(): MissionDashboard {

    const today = this.getToday();

    const weekStart =
      MissionEngine.getWeekStart(this.now);

    const weekEnd =
      MissionEngine.shiftDate(weekStart, 6);

    const restDay = this.isRestDay();

    const workoutToday =
      this.getWorkoutDates(today, today).size;

    const mealsToday =
      this.getDailyMealCount(today);

    const hydrationToday =
      this.getActivityDates(
        'hydration',
        today,
        today
      ).size;

    const recoveryToday =
      this.getActivityDates(
        'recovery',
        today,
        today
      ).size;

    const dailyMissions: MissionProgress[] = [

      restDay

        ? this.createProgress(
            'daily-recovery',
            recoveryToday,
            1,
            today
          )

        : this.createProgress(
            'daily-workout',
            workoutToday,
            1,
            today
          ),

      this.createProgress(
        'daily-meals',
        mealsToday,
        3,
        today
      ),

      this.createProgress(
        'daily-hydration',
        hydrationToday,
        1,
        today
      ),
    ];

    const dailyCompleted =
      dailyMissions.filter(
        mission => mission.completed
      ).length;

    const dailyTotal = dailyMissions.length;

    dailyMissions.push(

      this.createProgress(
        'perfect-day',
        dailyCompleted,
        dailyTotal,
        today
      )
    );

    const weeklyWorkoutDays =
      this.getWorkoutDates(
        weekStart,
        today
      ).size;

    const weeklyNutritionDays =
      this.getActivityDates(
        'meal',
        weekStart,
        today
      ).size;

    const weeklyHydrationDays =
      this.getActivityDates(
        'hydration',
        weekStart,
        today
      ).size;

    const weeklyTarget = Math.max(
      1,
      this.weeklyPlan?.totalWorkoutDays ?? 3
    );

    const weeklyMissions: MissionProgress[] = [

      this.createProgress(
        'weekly-workout',
        weeklyWorkoutDays,
        weeklyTarget,
        weekStart
      ),

      this.createProgress(
        'weekly-nutrition',
        weeklyNutritionDays,
        5,
        weekStart
      ),

      this.createProgress(
        'weekly-hydration',
        weeklyHydrationDays,
        5,
        weekStart
      ),
    ];

    const weeklyCompleted =
      weeklyMissions.filter(
        mission => mission.completed
      ).length;

    const earnedXP =
      this.transactions
        .filter(transaction =>
          transaction.type === 'challenge' &&
          transaction.eventId.startsWith('mission:')
        )
        .reduce(
          (total, transaction) =>
            total + transaction.xp,
          0
        );

    return {

      date: today,

      weekStart,

      weekEnd,

      isRestDay: restDay,

      dailyMissions,

      weeklyMissions,

      dailyCompleted,

      dailyTotal,

      weeklyCompleted,

      weeklyTotal: weeklyMissions.length,

      dailyPercentage: Math.round(
        dailyCompleted / dailyTotal * 100
      ),

      earnedXP,
    };
  }

  public getPendingRewards(): MissionProgress[] {

    const dashboard = this.generate();

    return [

      ...dashboard.dailyMissions,

      ...dashboard.weeklyMissions,

    ].filter(
      mission =>
        mission.completed &&
        !mission.rewarded
    );
  }
}
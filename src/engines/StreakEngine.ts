import type {
    XPTransaction,
} from '@/types/gamification';

import {
    STREAK_CONFIG,
    STREAK_MILESTONES,
    type StreakDay,
    type StreakDayStatus,
    type StreakState,
} from '@/types/streak';

export class StreakEngine {

  constructor(
    private readonly transactions: XPTransaction[],
    private readonly now: Date = new Date()
  ) {}

  public static getLocalDate(
    date: Date = new Date()
  ): string {

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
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

    return StreakEngine.getLocalDate(value);
  }

  private isValidDate(date: string): boolean {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {

      return false;
    }

    const parsed = new Date(
      `${date}T00:00:00Z`
    );

    return (

      Number.isFinite(parsed.getTime()) &&

      parsed.toISOString().slice(0, 10) === date
    );
  }

  private isActivity(
    transaction: XPTransaction
  ): boolean {

    return (

      transaction.xp > 0 &&

      (
        transaction.type === 'workout' ||

        transaction.type === 'partial-workout' ||

        transaction.type === 'meal' ||

        transaction.type === 'hydration' ||

        transaction.type === 'recovery'
      )
    );
  }

  private getActivityMap():
    Map<string, Set<string>> {

    const map = new Map<
      string,
      Set<string>
    >();

    const today =
      StreakEngine.getLocalDate(this.now);

    for (const transaction of this.transactions) {

      if (!this.isActivity(transaction)) {

        continue;
      }

      if (

        !this.isValidDate(transaction.date) ||

        transaction.date > today

      ) {

        continue;
      }

      if (!map.has(transaction.date)) {

        map.set(
          transaction.date,
          new Set<string>()
        );
      }

      map.get(transaction.date)?.add(
        transaction.type
      );
    }

    return map;
  }

  public generate(): StreakState {

    const activityMap =
      this.getActivityMap();

    const today =
      StreakEngine.getLocalDate(this.now);

    const activeDates = [
      ...activityMap.keys(),
    ].sort();

    let currentStreak = 0;

    let longestStreak = 0;

    let totalActiveDays = 0;

    let protectionCredits = 0;

    const protectedDates: string[] = [];

    const days: StreakDay[] = [];

    const firstDate =
      activeDates[0] ?? today;

    let date = firstDate;

    while (date <= today) {

      const activities = [
        ...(activityMap.get(date) ?? []),
      ];

      let status: StreakDayStatus;

      if (activities.length > 0) {

        totalActiveDays++;

        currentStreak++;

        const recoveryOnly =
          activities.includes('recovery') &&

          !activities.includes('workout') &&

          !activities.includes('partial-workout');

        status = recoveryOnly

          ? 'recovery'

          : 'active';

        if (

          totalActiveDays %
            STREAK_CONFIG.daysPerProtection === 0

        ) {

          protectionCredits = Math.min(

            STREAK_CONFIG.maxProtectionCredits,

            protectionCredits + 1
          );
        }

      } else if (date === today) {

        // Never break a streak before
        // the current day has ended.

        status = 'pending';

      } else if (

        currentStreak > 0 &&

        protectionCredits > 0

      ) {

        protectionCredits--;

        protectedDates.push(date);

        currentStreak++;

        status = 'protected';

      } else {

        currentStreak = 0;

        status = 'missed';
      }

      longestStreak = Math.max(

        longestStreak,

        currentStreak
      );

      days.push({

        date,

        status,

        activities,
      });

      date = StreakEngine.shiftDate(
        date,
        1
      );
    }

    return {

      currentStreak,

      longestStreak,

      totalActiveDays,

      protectionCredits,

      protectedDates,

      todayCompleted:
        activityMap.has(today),

      days,

      milestones: STREAK_MILESTONES.map(
        milestone => ({

          ...milestone,

          unlocked:
            longestStreak >= milestone.days,
        })
      ),
    };
  }

  public static getWeekDays(
    streak: StreakState,
    now: Date = new Date()
  ): StreakDay[] {

    const monday = new Date(now);

    const dayIndex =
      (monday.getDay() + 6) % 7;

    monday.setDate(
      monday.getDate() - dayIndex
    );

    const start =
      StreakEngine.getLocalDate(monday);

    const today =
      StreakEngine.getLocalDate(now);

    const map = new Map(
      streak.days.map(day => [
        day.date,
        day,
      ])
    );

    return Array.from(
      { length: 7 },

      (_, index): StreakDay => {

        const date =
          StreakEngine.shiftDate(
            start,
            index
          );

        return map.get(date) ?? {

          date,

          activities: [],

          status:

            date > today

              ? 'future'

              : date === today

                ? 'pending'

                : 'missed',
        };
      }
    );
  }

  public static getMonthDays(
    streak: StreakState,
    year: number,
    month: number,
    now: Date = new Date()
  ): StreakDay[] {

    const count = new Date(
      year,
      month + 1,
      0
    ).getDate();

    const today =
      StreakEngine.getLocalDate(now);

    const map = new Map(
      streak.days.map(day => [
        day.date,
        day,
      ])
    );

    return Array.from(
      { length: count },

      (_, index): StreakDay => {

        const date =
          StreakEngine.getLocalDate(
            new Date(
              year,
              month,
              index + 1,
              12
            )
          );

        return map.get(date) ?? {

          date,

          activities: [],

          status:

            date > today

              ? 'future'

              : date === today

                ? 'pending'

                : 'missed',
        };
      }
    );
  }
}
import type {
    DailyActivity,
    WorkoutAnalytics,
    WorkoutHistoryRecord,
} from '@/types/history';

export class AnalyticsEngine {

  constructor(
    private records: WorkoutHistoryRecord[]
  ) {}

  public static getDateKey(
    date: Date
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

  private shiftDate(
    date: Date,
    amount: number
  ): Date {

    const result = new Date(date);

    result.setDate(
      result.getDate() + amount
    );

    return result;
  }

  private getWorkoutDate(
    record: WorkoutHistoryRecord
  ): string {

    return AnalyticsEngine.getDateKey(
      new Date(record.finishedAt)
    );
  }

  private getActiveDates(): Set<string> {

    return new Set(
      this.records
        .filter(
          (record) =>
            record.completedSets > 0
        )
        .map(
          (record) =>
            this.getWorkoutDate(record)
        )
    );
  }

  public getCurrentStreak(): number {

    const dates = this.getActiveDates();

    let cursor = new Date();

    // Yesterday's streak remains active
    // until the current day ends.

    if (
      !dates.has(
        AnalyticsEngine.getDateKey(cursor)
      )
    ) {

      cursor = this.shiftDate(cursor, -1);
    }

    let streak = 0;

    while (
      dates.has(
        AnalyticsEngine.getDateKey(cursor)
      )
    ) {

      streak++;

      cursor = this.shiftDate(cursor, -1);
    }

    return streak;
  }

  public getLongestStreak(): number {

    const dates = this.getActiveDates();

    let longest = 0;

    for (const dateKey of dates) {

      const cursor = new Date(
        `${dateKey}T12:00:00`
      );

      const previous = this.shiftDate(
        cursor,
        -1
      );

      if (
        dates.has(
          AnalyticsEngine.getDateKey(previous)
        )
      ) {
        continue;
      }

      let streak = 0;

      let current = cursor;

      while (
        dates.has(
          AnalyticsEngine.getDateKey(current)
        )
      ) {

        streak++;

        current = this.shiftDate(current, 1);
      }

      longest = Math.max(
        longest,
        streak
      );
    }

    return longest;
  }

  public getWeeklyActivity():
    DailyActivity[] {

    const today = new Date();

    const monday = this.shiftDate(
      today,
      -((today.getDay() + 6) % 7)
    );

    const todayKey =
      AnalyticsEngine.getDateKey(today);

    const labels = [
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ];

    return labels.map((label, index) => {

      const date = this.shiftDate(
        monday,
        index
      );

      const key =
        AnalyticsEngine.getDateKey(date);

      const workouts = this.records.filter(
        (record) =>
          this.getWorkoutDate(record) === key
      );

      return {
        date: key,
        label,
        workouts: workouts.length,

        durationSeconds: workouts.reduce(
          (sum, record) =>
            sum + record.durationSeconds,
          0
        ),

        completedSets: workouts.reduce(
          (sum, record) =>
            sum + record.completedSets,
          0
        ),

        isToday: key === todayKey,
      };
    });
  }

  public generateAnalytics():
    WorkoutAnalytics {

    const weeklyActivity =
      this.getWeeklyActivity();

    const completedWorkouts =
      this.records.filter(
        (record) =>
          record.status === 'completed'
      ).length;

    return {

      totalWorkouts:
        this.records.length,

      completedWorkouts,

      partialWorkouts:
        this.records.length -
        completedWorkouts,

      totalDurationSeconds:
        this.records.reduce(
          (sum, record) =>
            sum + record.durationSeconds,
          0
        ),

      totalReps:
        this.records.reduce(
          (sum, record) =>
            sum + record.totalReps,
          0
        ),

      totalSets:
        this.records.reduce(
          (sum, record) =>
            sum + record.completedSets,
          0
        ),

      totalHoldSeconds:
        this.records.reduce(
          (sum, record) =>
            sum + record.totalHoldSeconds,
          0
        ),

      currentStreak:
        this.getCurrentStreak(),

      longestStreak:
        this.getLongestStreak(),

      weeklyWorkouts:
        weeklyActivity.reduce(
          (sum, day) =>
            sum + day.workouts,
          0
        ),

      weeklyDurationSeconds:
        weeklyActivity.reduce(
          (sum, day) =>
            sum + day.durationSeconds,
          0
        ),

      weeklyActivity,
    };
  }

  public static formatDuration(
    seconds: number
  ): string {

    if (seconds < 60) {
      return `${seconds}s`;
    }

    if (seconds < 3600) {

      return `${Math.floor(
        seconds / 60
      )}m`;
    }

    const hours = Math.floor(
      seconds / 3600
    );

    const minutes = Math.floor(
      (seconds % 3600) / 60
    );

    return `${hours}h ${minutes}m`;
  }
}
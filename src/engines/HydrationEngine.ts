import type {
    HydrationSummary,
    WaterEntry,
} from '@/types/hydration';

export class HydrationEngine {

  public static validateAmount(
    amountMl: number
  ): boolean {

    return (
      Number.isInteger(amountMl) &&
      amountMl > 0 &&
      amountMl <= 2000
    );
  }

  public static validateGoal(
    goalMl: number
  ): boolean {

    return (
      Number.isInteger(goalMl) &&
      goalMl >= 500 &&
      goalMl <= 5000
    );
  }

  public static createEntry(
    date: string,
    amountMl: number
  ): WaterEntry {

    if (!this.validateAmount(amountMl)) {
      throw new Error('Invalid water amount.');
    }

    const parsed =
      new Date(`${date}T00:00:00Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date
    ) {
      throw new Error('Invalid date.');
    }

    return {

      id:
        `water-${Date.now()}-` +
        Math.random().toString(36).slice(2, 10),

      date,

      amountMl,

      createdAt: new Date().toISOString(),
    };
  }

  public static getDailySummary(
    date: string,
    entries: WaterEntry[],
    targetMl: number
  ): HydrationSummary {

    const dailyEntries = entries.filter(
      entry => entry.date === date
    );

    const consumedMl = dailyEntries.reduce(
      (total, entry) =>
        total + entry.amountMl,
      0
    );

    const remainingMl = Math.max(
      0,
      targetMl - consumedMl
    );

    const percentage = targetMl > 0

      ? Math.round(
          consumedMl / targetMl * 100
        )

      : 0;

    return {

      date,

      consumedMl,

      targetMl,

      remainingMl,

      percentage,

      entries: dailyEntries,

      goalCompleted:
        targetMl > 0 &&
        consumedMl >= targetMl,
    };
  }

  public static formatLitres(
    amountMl: number
  ): string {

    return (
      amountMl / 1000
    ).toFixed(2);
  }
}
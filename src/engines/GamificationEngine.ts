import {
    XP_REWARDS,
    type LevelProgress,
    type RewardEvent,
    type XPTransaction,
} from '@/types/gamification';

import {
    getAchievementById,
} from '@/data/achievements';

import {
    getMissionReward,
} from '@/data/missions';

export class GamificationEngine {

  constructor(
    private readonly transactions: XPTransaction[]
  ) {}

  public getTotalXP(): number {

    return this.transactions.reduce(
      (total, transaction) =>
        total + transaction.xp,
      0
    );
  }

  public static getLevel(xp: number): number {

    const safeXP = Number.isFinite(xp)
      ? Math.max(0, xp)
      : 0;

    return Math.floor(
      Math.sqrt(safeXP / 100)
    ) + 1;
  }

  public static getXPForLevel(
    level: number
  ): number {

    return 100 * Math.pow(
      Math.max(1, Math.floor(level)) - 1,
      2
    );
  }

  public static getRank(level: number): string {

    if (level >= 50) return 'PaceFold Legend';
    if (level >= 30) return 'Grandmaster';
    if (level >= 20) return 'Fitness Master';
    if (level >= 15) return 'Champion';
    if (level >= 10) return 'PaceFold Elite';
    if (level >= 7) return 'Fitness Warrior';
    if (level >= 5) return 'Challenger';
    if (level >= 3) return 'Explorer';

    return 'Rookie';
  }

  public getLevelProgress(): LevelProgress {

    const totalXP = this.getTotalXP();

    const level =
      GamificationEngine.getLevel(totalXP);

    const startXP =
      GamificationEngine.getXPForLevel(level);

    const nextLevelXP =
      GamificationEngine.getXPForLevel(level + 1);

    const currentLevelXP =
      totalXP - startXP;

    const requiredXP =
      nextLevelXP - startXP;

    return {
      level,
      rank: GamificationEngine.getRank(level),
      totalXP,
      currentLevelXP,
      requiredXP,
      remainingXP: nextLevelXP - totalXP,
      nextLevelXP,
      percentage: Math.min(
        100,
        Math.round(
          currentLevelXP / requiredXP * 100
        )
      ),
    };
  }

  public hasReward(eventId: string): boolean {

    return this.transactions.some(
      transaction =>
        transaction.eventId === eventId
    );
  }

  public getDailyTransactions(
    date: string
  ): XPTransaction[] {

    return this.transactions.filter(
      transaction => transaction.date === date
    );
  }

  public getDailyXP(date: string): number {

    return this.getDailyTransactions(date)
      .reduce(
        (total, transaction) =>
          total + transaction.xp,
        0
      );
  }

  public calculateReward(
    event: RewardEvent
  ): number {

    if (this.hasReward(event.eventId)) {
      return 0;
    }

    // Achievement rewards.

    if (event.type === 'achievement') {

      const prefix = 'achievement-';

      if (!event.eventId.startsWith(prefix)) {
        return 0;
      }

      const achievementId =
        event.eventId.slice(prefix.length);

      return getAchievementById(
        achievementId
      )?.xp ?? 0;
    }

    // Mission and weekly challenge rewards.

    if (
      event.type === 'challenge' &&
      event.eventId.startsWith('mission:')
    ) {

      return getMissionReward(
        event.eventId,
        event.date
      );
    }

    const dailyTransactions =
      this.getDailyTransactions(event.date);

    const baseXP = XP_REWARDS[event.type];

    if (!baseXP) {
      return 0;
    }

    // Workout XP daily limit.

    if (
      event.type === 'workout' ||
      event.type === 'partial-workout'
    ) {

      const earnedXP = dailyTransactions
        .filter(transaction =>
          transaction.type === 'workout' ||
          transaction.type === 'partial-workout'
        )
        .reduce(
          (total, transaction) =>
            total + transaction.xp,
          0
        );

      return Math.max(
        0,
        Math.min(baseXP, 100 - earnedXP)
      );
    }

    // Meal XP daily limit.

    if (event.type === 'meal') {

      const count = dailyTransactions.filter(
        transaction =>
          transaction.type === 'meal'
      ).length;

      if (count >= 4) {
        return 0;
      }
    }

    // Hydration XP once per day.

    if (event.type === 'hydration') {

      const alreadyRewarded =
        dailyTransactions.some(
          transaction =>
            transaction.type === 'hydration'
        );

      if (alreadyRewarded) {
        return 0;
      }
    }

    // Recovery XP once per day.

    if (event.type === 'recovery') {

      const alreadyRewarded =
        dailyTransactions.some(
          transaction =>
            transaction.type === 'recovery'
        );

      if (alreadyRewarded) {
        return 0;
      }
    }

    return baseXP;
  }

  public createTransaction(
    event: RewardEvent
  ): XPTransaction | null {

    const xp = this.calculateReward(event);

    if (xp <= 0) {
      return null;
    }

    return {
      id: `xp-${event.eventId}`,
      eventId: event.eventId,
      type: event.type,
      title: event.title,
      xp,
      date: event.date,
      createdAt: new Date().toISOString(),
    };
  }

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
}
import { create } from 'zustand';

import {
    StreakEngine,
} from '@/engines/StreakEngine';

import type {
    XPTransaction,
} from '@/types/gamification';

import type {
    StreakState,
} from '@/types/streak';

interface StreakStore {

  streak: StreakState;

  initialized: boolean;

  refreshStreak: (
    transactions: XPTransaction[]
  ) => void;

  resetStreak: () => void;
}

const createEmptyStreak = (): StreakState => {

  return new StreakEngine([]).generate();
};

export const useStreakStore =
  create<StreakStore>()((set) => ({

    streak: createEmptyStreak(),

    initialized: false,

    refreshStreak: (transactions) => {

      const engine =
        new StreakEngine(transactions);

      set({

        streak: engine.generate(),

        initialized: true,
      });
    },

    resetStreak: () => {

      set({

        streak: createEmptyStreak(),

        initialized: false,
      });
    },
  }));
import { create } from 'zustand';

import {
    createJSONStorage,
    persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

import type {
    LevelProgress,
    RewardEvent,
    RewardResult,
    XPTransaction,
} from '@/types/gamification';

interface GamificationState {

  transactions: XPTransaction[];

  lastReward: XPTransaction | null;

  pendingLevelUp: number | null;

  awardXP: (
    event: RewardEvent
  ) => RewardResult;

  getTotalXP: () => number;

  getLevelProgress: () => LevelProgress;

  getDailyXP: (
    date: string
  ) => number;

  dismissReward: () => void;

  dismissLevelUp: () => void;

  resetGamification: () => void;
}

export const useGamificationStore =
  create<GamificationState>()(

    persist(

      (set, get) => ({

        transactions: [],

        lastReward: null,

        pendingLevelUp: null,

        awardXP: event => {

          const state = get();

          const engine =
            new GamificationEngine(
              state.transactions
            );

          const previousLevel =
            engine.getLevelProgress().level;

          const transaction =
            engine.createTransaction(event);

          if (!transaction) {

            return {

              success: false,

              earnedXP: 0,

              levelUp: false,

              previousLevel,

              currentLevel: previousLevel,

              message:
                'Reward already earned or daily limit reached.',
            };
          }

          const transactions = [

            ...state.transactions,

            transaction,
          ];

          const updatedEngine =
            new GamificationEngine(
              transactions
            );

          const currentLevel =
            updatedEngine.getLevelProgress().level;

          const levelUp =
            currentLevel > previousLevel;

          set({

            transactions,

            lastReward: transaction,

            pendingLevelUp: levelUp
              ? currentLevel
              : state.pendingLevelUp,
          });

          return {

            success: true,

            earnedXP: transaction.xp,

            levelUp,

            previousLevel,

            currentLevel,

            message:
              `+${transaction.xp} XP earned!`,
          };
        },

        getTotalXP: () => {

          return new GamificationEngine(
            get().transactions
          ).getTotalXP();
        },

        getLevelProgress: () => {

          return new GamificationEngine(
            get().transactions
          ).getLevelProgress();
        },

        getDailyXP: date => {

          return new GamificationEngine(
            get().transactions
          ).getDailyXP(date);
        },

        dismissReward: () => {

          set({
            lastReward: null,
          });
        },

        dismissLevelUp: () => {

          set({
            pendingLevelUp: null,
          });
        },

        resetGamification: () => {

          set({

            transactions: [],

            lastReward: null,

            pendingLevelUp: null,
          });
        },
      }),

      {

        name: 'pacefold-gamification-storage',

        version: 1,

        storage: createJSONStorage(
          () => AsyncStorage
        ),

        partialize: state => ({

          transactions: state.transactions,
        }),
      }
    )
  );
import { create } from 'zustand';

import {
    createJSONStorage,
    persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    HydrationEngine,
} from '@/engines/HydrationEngine';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import {
    DEFAULT_WATER_GOAL,
    type HydrationSummary,
    type WaterEntry,
} from '@/types/hydration';

interface HydrationState {

  entries: WaterEntry[];

  dailyGoalMl: number;

  dailyGoals: Record<string, number>;

  addWater: (
    date: string,
    amountMl: number
  ) => boolean;

  removeEntry: (
    id: string
  ) => void;

  undoLastEntry: (
    date: string
  ) => void;

  setDailyGoal: (
    goalMl: number
  ) => boolean;

  getDailySummary: (
    date: string
  ) => HydrationSummary;

  clearDate: (
    date: string
  ) => void;

  resetHydration: () => void;
}

export const useHydrationStore =
  create<HydrationState>()(

    persist(

      (set, get) => ({

        entries: [],

        dailyGoalMl: DEFAULT_WATER_GOAL,

        dailyGoals: {},

        addWater: (date, amountMl) => {

          if (
            !HydrationEngine.validateAmount(
              amountMl
            ) ||
            date > FoodDiaryEngine.getLocalDate()
          ) {
            return false;
          }

          try {

            const entry =
              HydrationEngine.createEntry(
                date,
                amountMl
              );

            set(state => ({

              entries: [
                ...state.entries,
                entry,
              ],

              dailyGoals: {

                ...state.dailyGoals,

                [date]:
                  state.dailyGoals[date] ??
                  state.dailyGoalMl,
              },
            }));

            return true;

          } catch {

            return false;
          }
        },

        removeEntry: id => {

          set(state => ({

            entries: state.entries.filter(
              entry => entry.id !== id
            ),
          }));
        },

        undoLastEntry: date => {

          const entries = get().entries.filter(
            entry => entry.date === date
          );

          const lastEntry =
            entries[entries.length - 1];

          if (!lastEntry) {
            return;
          }

          get().removeEntry(lastEntry.id);
        },

        setDailyGoal: goalMl => {

          if (
            !HydrationEngine.validateGoal(goalMl)
          ) {
            return false;
          }

          const today =
            FoodDiaryEngine.getLocalDate();

          set(state => ({

            dailyGoalMl: goalMl,

            dailyGoals: {

              ...state.dailyGoals,

              [today]: goalMl,
            },
          }));

          return true;
        },

        getDailySummary: date => {

          const state = get();

          return HydrationEngine.getDailySummary(

            date,

            state.entries,

            state.dailyGoals[date] ??
              state.dailyGoalMl
          );
        },

        clearDate: date => {

          set(state => ({

            entries: state.entries.filter(
              entry => entry.date !== date
            ),
          }));
        },

        resetHydration: () => {

          set({

            entries: [],

            dailyGoalMl: DEFAULT_WATER_GOAL,

            dailyGoals: {},
          });
        },
      }),

      {

        name: 'pacefold-hydration-storage',

        version: 1,

        storage: createJSONStorage(
          () => AsyncStorage
        ),

        partialize: state => ({

          entries: state.entries,

          dailyGoalMl: state.dailyGoalMl,

          dailyGoals: state.dailyGoals,
        }),
      }
    )
  );
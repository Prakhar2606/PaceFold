import { create } from 'zustand';

import { workoutDatabase } from '@/database/WorkoutDatabase';

import { AnalyticsEngine } from '@/engines/AnalyticsEngine';

import type {
    WorkoutAnalytics,
    WorkoutHistoryRecord,
} from '@/types/history';

interface HistoryState {

  records: WorkoutHistoryRecord[];

  analytics: WorkoutAnalytics;

  loading: boolean;

  initialized: boolean;

  error: string | null;

  pendingRecords: WorkoutHistoryRecord[];

  loadHistory: () => Promise<void>;

  saveWorkout: (
    result: WorkoutHistoryRecord
  ) => Promise<void>;

  retryPending: () => Promise<void>;

  deleteWorkout: (
    id: string
  ) => Promise<void>;

  clearHistory: () => Promise<void>;
}

// Serialize database operations.

let operationQueue: Promise<void> =
  Promise.resolve();

function enqueue(
  operation: () => Promise<void>
): Promise<void> {

  const next =
    operationQueue.then(operation);

  operationQueue =
    next.catch(() => {});

  return next;
}

export const useHistoryStore =
  create<HistoryState>((set, get) => ({

    records: [],

    analytics:
      new AnalyticsEngine([])
        .generateAnalytics(),

    loading: false,

    initialized: false,

    error: null,

    pendingRecords: [],

    loadHistory: () => enqueue(async () => {

      set({
        loading: true,
        error: null,
      });

      try {

        const records =
          await workoutDatabase
            .getAllWorkouts();

        set({
          records,

          analytics:
            new AnalyticsEngine(records)
              .generateAnalytics(),

          initialized: true,
          loading: false,
        });

      } catch (error) {

        console.warn(error);

        set({
          loading: false,
          error: 'Unable to load workout history.',
        });
      }
    }),

    saveWorkout: (result) =>
      enqueue(async () => {

        try {

          await workoutDatabase
            .saveWorkout(result);

          const records =
            await workoutDatabase
              .getAllWorkouts();

          set((state) => ({

            records,

            analytics:
              new AnalyticsEngine(records)
                .generateAnalytics(),

            initialized: true,

            error: null,

            pendingRecords:
              state.pendingRecords.filter(
                (record) =>
                  record.id !== result.id
              ),
          }));

        } catch (error) {

          console.warn(error);

          set((state) => ({

            error: 'Workout could not be saved.',

            pendingRecords: [
              ...state.pendingRecords.filter(
                (record) =>
                  record.id !== result.id
              ),
              result,
            ],
          }));
        }
      }),

    retryPending: async () => {

      const pending = [
        ...get().pendingRecords,
      ];

      for (const record of pending) {

        await get().saveWorkout(record);
      }
    },

    deleteWorkout: (id) =>
      enqueue(async () => {

        try {

          await workoutDatabase
            .deleteWorkout(id);

          const records =
            await workoutDatabase
              .getAllWorkouts();

          set({
            records,

            analytics:
              new AnalyticsEngine(records)
                .generateAnalytics(),

            error: null,
          });

        } catch (error) {

          console.warn(error);

          set({
            error: 'Unable to delete workout.',
          });
        }
      }),

    clearHistory: () =>
      enqueue(async () => {

        try {

          await workoutDatabase
            .clearHistory();

          set({
            records: [],

            analytics:
              new AnalyticsEngine([])
                .generateAnalytics(),

            pendingRecords: [],

            error: null,
          });

        } catch (error) {

          console.warn(error);

          set({
            error: 'Unable to clear history.',
          });
        }
      }),
  }));
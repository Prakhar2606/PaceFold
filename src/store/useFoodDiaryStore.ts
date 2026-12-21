import { create } from 'zustand';

import {
    foodDiaryRepository,
} from '@/repositories/FoodDiaryRepository';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import type {
    CreateFoodDiaryEntry,

    DailyNutritionSummary,
    FoodDiaryEntry,
    MealType,
} from '@/types/foodDiary';

interface DiaryActionResult {

  success: boolean;

  message: string;
}

interface FoodDiaryState {

  selectedDate: string;

  entries: FoodDiaryEntry[];

  summary: DailyNutritionSummary;

  loading: boolean;

  saving: boolean;

  initialized: boolean;

  error: string | null;

  initialize: () => Promise<void>;

  loadDate: (
    date: string
  ) => Promise<void>;

  refresh: () => Promise<void>;

  goToPreviousDay: () => Promise<void>;

  goToNextDay: () => Promise<void>;

  goToToday: () => Promise<void>;

  addFood: (
    input: CreateFoodDiaryEntry
  ) => Promise<DiaryActionResult>;

  updateQuantity: (
    id: string,
    quantity: number
  ) => Promise<DiaryActionResult>;

  moveFood: (
    id: string,
    mealType: MealType
  ) => Promise<DiaryActionResult>;

  deleteFood: (
    id: string
  ) => Promise<DiaryActionResult>;

  clearSelectedDate:
    () => Promise<DiaryActionResult>;

  clearAllHistory:
    () => Promise<DiaryActionResult>;
}

const today =
  FoodDiaryEngine.getLocalDate();

let loadRequestId = 0;

function getErrorMessage(
  error: unknown
): string {

  return error instanceof Error

    ? error.message

    : 'Something went wrong.';
}

export const useFoodDiaryStore =
  create<FoodDiaryState>((set, get) => {

    const runMutation = async (

      action: () => Promise<unknown>,

      successMessage: string

    ): Promise<DiaryActionResult> => {

      if (get().saving) {

        return {

          success: false,

          message:
            'Another operation is in progress.',
        };
      }

      set({

        saving: true,

        error: null,
      });

      try {

        await action();

      } catch (error) {

        const message =
          getErrorMessage(error);

        set({

          saving: false,

          error: message,
        });

        return {

          success: false,

          message,
        };
      }

      try {

        await get().refresh();

        return {

          success: true,

          message: get().error

            ? `${successMessage} Refresh failed.`

            : successMessage,
        };

      } finally {

        set({ saving: false });
      }
    };

    return {

      selectedDate: today,

      entries: [],

      summary:
        FoodDiaryEngine.getDailySummary(
          today,
          []
        ),

      loading: false,

      saving: false,

      initialized: false,

      error: null,

      initialize: async () => {

        if (get().initialized) {
          return;
        }

        await get().loadDate(
          get().selectedDate
        );
      },

      loadDate: async date => {

        const requestId =
          ++loadRequestId;

        set({

          selectedDate: date,

          entries: [],

          summary:
            FoodDiaryEngine.getDailySummary(
              date,
              []
            ),

          loading: true,

          error: null,
        });

        try {

          const entries =
            await foodDiaryRepository
              .getEntriesByDate(date);

          if (requestId !== loadRequestId) {
            return;
          }

          set({

            entries,

            summary:
              FoodDiaryEngine.getDailySummary(
                date,
                entries
              ),

            loading: false,

            initialized: true,
          });

        } catch (error) {

          if (requestId !== loadRequestId) {
            return;
          }

          set({

            loading: false,

            error: getErrorMessage(error),
          });
        }
      },

      refresh: async () => {

        await get().loadDate(
          get().selectedDate
        );
      },

      goToPreviousDay: async () => {

        const previousDate =
          FoodDiaryEngine.shiftDate(
            get().selectedDate,
            -1
          );

        await get().loadDate(previousDate);
      },

      goToNextDay: async () => {

        const nextDate =
          FoodDiaryEngine.shiftDate(
            get().selectedDate,
            1
          );

        const currentDate =
          FoodDiaryEngine.getLocalDate();

        if (nextDate > currentDate) {
          return;
        }

        await get().loadDate(nextDate);
      },

      goToToday: async () => {

        await get().loadDate(
          FoodDiaryEngine.getLocalDate()
        );
      },

      addFood: async input => {

        return runMutation(

          () =>
            foodDiaryRepository.addEntry(input),

          'Food added successfully.'
        );
      },

      updateQuantity: async (
        id,
        quantity
      ) => {

        return runMutation(

          async () => {

            const entry =
              await foodDiaryRepository
                .getEntryById(id);

            if (!entry) {

              throw new Error(
                'Food entry not found.'
              );
            }

            const maximum =
              entry.servingUnit === 'g' ||
              entry.servingUnit === 'ml'

                ? 5000

                : 50;

            if (
              !Number.isFinite(quantity) ||
              quantity <= 0 ||
              quantity > maximum
            ) {

              throw new Error(
                'Invalid food quantity.'
              );
            }

            const nutrients =
              FoodDiaryEngine.recalculatePortion(
                entry,
                quantity
              );

            await foodDiaryRepository
              .updateEntry(id, {

                quantity,

                nutrients,
              });
          },

          'Portion updated successfully.'
        );
      },

      moveFood: async (
        id,
        mealType
      ) => {

        return runMutation(

          () =>
            foodDiaryRepository.updateEntry(
              id,
              { mealType }
            ),

          'Food moved successfully.'
        );
      },

      deleteFood: async id => {

        return runMutation(

          () =>
            foodDiaryRepository.deleteEntry(id),

          'Food deleted successfully.'
        );
      },

      clearSelectedDate: async () => {

        const date = get().selectedDate;

        return runMutation(

          () =>
            foodDiaryRepository.clearDate(date),

          'Daily food diary cleared.'
        );
      },

      clearAllHistory: async () => {

        return runMutation(

          () =>
            foodDiaryRepository.clearAll(),

          'Nutrition history cleared.'
        );
      },
    };
  });
import { useEffect } from 'react';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    useFoodDiaryStore,
} from '@/store/useFoodDiaryStore';

import {
    useHydrationStore,
} from '@/store/useHydrationStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

import {
    HydrationEngine,
} from '@/engines/HydrationEngine';

export default function GamificationBootstrap() {

  useEffect(() => {

    const isReady = (): boolean => {

      return (

        useGamificationStore.persist.hasHydrated() &&

        useFitnessStore.persist.hasHydrated() &&

        useFitnessStore.getState()
          .onboardingCompleted
      );
    };

    // WORKOUT REWARDS

    const processWorkouts = () => {

      if (!isReady()) {
        return;
      }

      const records =
        useHistoryStore.getState().records;

      const today =
        GamificationEngine.getLocalDate();

      const sortedRecords =
        [...records].sort(

          (a, b) =>

            new Date(a.finishedAt).getTime() -

            new Date(b.finishedAt).getTime()
        );

      sortedRecords.forEach(record => {

        if (record.completedSets <= 0) {
          return;
        }

        const finishedAt =
          new Date(record.finishedAt);

        if (
          !Number.isFinite(
            finishedAt.getTime()
          )
        ) {
          return;
        }

        const date =
          GamificationEngine.getLocalDate(
            finishedAt
          );

        // Reward today's saved workouts only.

        if (date !== today) {
          return;
        }

        const completed =
          record.status === 'completed';

        useGamificationStore
          .getState()
          .awardXP({

            eventId:
              `workout-${record.id}`,

            type: completed

              ? 'workout'

              : 'partial-workout',

            title: completed

              ? 'Workout completed'

              : 'Partial workout completed',

            date,
          });
      });
    };

    // FOOD REWARDS

    const processMeals = () => {

      if (!isReady()) {
        return;
      }

      const state =
        useFoodDiaryStore.getState();

      if (
        state.loading ||
        state.saving ||
        state.error
      ) {
        return;
      }

      const today =
        GamificationEngine.getLocalDate();

      if (state.selectedDate !== today) {
        return;
      }

      if (!state.summary) {
        return;
      }

      state.summary.meals.forEach(meal => {

        if (meal.entries.length === 0) {
          return;
        }

        // Prevent rewarding stale diary data.

        const hasTodayEntry =
          meal.entries.some(
            entry => entry.date === today
          );

        if (!hasTodayEntry) {
          return;
        }

        useGamificationStore
          .getState()
          .awardXP({

            eventId:
              `meal-${today}-${meal.mealType}`,

            type: 'meal',

            title:
              `${meal.mealType} logged`,

            date: today,
          });
      });
    };

    // HYDRATION REWARDS

    const processHydration = () => {

      if (
        !isReady() ||
        !useHydrationStore.persist.hasHydrated()
      ) {
        return;
      }

      const state =
        useHydrationStore.getState();

      const today =
        GamificationEngine.getLocalDate();

      const summary =
        HydrationEngine.getDailySummary(

          today,

          state.entries,

          state.dailyGoals[today] ??
            state.dailyGoalMl
        );

      if (
        !summary.goalCompleted ||
        summary.entries.length === 0
      ) {
        return;
      }

      useGamificationStore
        .getState()
        .awardXP({

          eventId: `hydration-${today}`,

          type: 'hydration',

          title: 'Daily hydration goal reached',

          date: today,
        });
    };

    const processAll = () => {

      processWorkouts();

      processMeals();

      processHydration();
    };

    // SUBSCRIBE TO ACTUAL APPLICATION DATA

    const unsubscribeHistory =
      useHistoryStore.subscribe(
        (state, previousState) => {

          if (
            state.records !==
            previousState.records
          ) {

            processWorkouts();
          }
        }
      );

    const unsubscribeFood =
      useFoodDiaryStore.subscribe(
        () => processMeals()
      );

    const unsubscribeHydration =
      useHydrationStore.subscribe(
        () => processHydration()
      );

    const unsubscribeGameHydration =
      useGamificationStore.persist
        .onFinishHydration(processAll);

    const unsubscribeWaterHydration =
      useHydrationStore.persist
        .onFinishHydration(processHydration);

    const unsubscribeFitnessHydration =
      useFitnessStore.persist
        .onFinishHydration(processAll);

    const unsubscribeFitness =
      useFitnessStore.subscribe(
        (state, previousState) => {

          if (
            state.onboardingCompleted !==
            previousState.onboardingCompleted
          ) {

            processAll();
          }
        }
      );

    processAll();

    return () => {

      unsubscribeHistory();

      unsubscribeFood();

      unsubscribeHydration();

      unsubscribeGameHydration();

      unsubscribeWaterHydration();

      unsubscribeFitnessHydration();

      unsubscribeFitness();
    };

  }, []);

  return null;
}
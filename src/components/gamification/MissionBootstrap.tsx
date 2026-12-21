import { useEffect } from 'react';

import {
    AppState,
} from 'react-native';

import {
    useMissionStore,
} from '@/store/useMissionStore';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    useWorkoutStore,
} from '@/store/useWorkoutStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    MissionEngine,
} from '@/engines/MissionEngine';

export default function MissionBootstrap() {

  useEffect(() => {

    let lastDate = '';

    const refresh = () => {

      lastDate =
        MissionEngine.getLocalDate();

      if (
        useFitnessStore.persist.hasHydrated() &&
        !useFitnessStore.getState()
          .onboardingCompleted
      ) {

        useMissionStore
          .getState()
          .resetMissions();

        return;
      }

      useMissionStore
        .getState()
        .refreshMissions();
    };

    const unsubscribeGame =
      useGamificationStore.subscribe(
        (state, previous) => {

          if (
            state.transactions !==
            previous.transactions
          ) {
            refresh();
          }
        }
      );

    const unsubscribeHistory =
      useHistoryStore.subscribe(
        (state, previous) => {

          if (
            state.records !== previous.records ||
            state.initialized !== previous.initialized
          ) {
            refresh();
          }
        }
      );

    const unsubscribeWorkout =
      useWorkoutStore.subscribe(
        (state, previous) => {

          if (
            state.weeklyPlan !== previous.weeklyPlan
          ) {
            refresh();
          }
        }
      );

    const unsubscribeFitness =
      useFitnessStore.subscribe(
        (state, previous) => {

          if (
            state.onboardingCompleted !==
            previous.onboardingCompleted
          ) {
            refresh();
          }
        }
      );

    const unsubscribeGameHydration =
      useGamificationStore.persist
        .onFinishHydration(refresh);

    const unsubscribeWorkoutHydration =
      useWorkoutStore.persist
        .onFinishHydration(refresh);

    const unsubscribeFitnessHydration =
      useFitnessStore.persist
        .onFinishHydration(refresh);

    const appStateSubscription =
      AppState.addEventListener(
        'change',
        state => {

          if (state === 'active') {
            refresh();
          }
        }
      );

    const interval = setInterval(() => {

      if (

        AppState.currentState === 'active' &&

        MissionEngine.getLocalDate() !== lastDate

      ) {

        refresh();
      }

    }, 30000);

    refresh();

    return () => {

      unsubscribeGame();

      unsubscribeHistory();

      unsubscribeWorkout();

      unsubscribeFitness();

      unsubscribeGameHydration();

      unsubscribeWorkoutHydration();

      unsubscribeFitnessHydration();

      appStateSubscription.remove();

      clearInterval(interval);
    };

  }, []);

  return null;
}
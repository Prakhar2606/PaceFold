import { useEffect } from 'react';

import {
    AppState,
} from 'react-native';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useStreakStore,
} from '@/store/useStreakStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    StreakEngine,
} from '@/engines/StreakEngine';

export default function StreakBootstrap() {

  useEffect(() => {

    let lastDate = '';

    const refresh = () => {

      if (

        !useGamificationStore.persist.hasHydrated() ||

        !useFitnessStore.persist.hasHydrated()

      ) {

        return;
      }

      if (

        !useFitnessStore.getState()
          .onboardingCompleted

      ) {

        useStreakStore.getState()
          .resetStreak();

        return;
      }

      lastDate =
        StreakEngine.getLocalDate();

      const transactions =
        useGamificationStore
          .getState().transactions;

      useStreakStore
        .getState()
        .refreshStreak(transactions);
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

    const unsubscribeFitnessHydration =
      useFitnessStore.persist
        .onFinishHydration(refresh);

    const subscription =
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

        StreakEngine.getLocalDate() !== lastDate

      ) {

        refresh();
      }

    }, 30000);

    refresh();

    return () => {

      clearInterval(interval);

      unsubscribeGame();

      unsubscribeFitness();

      unsubscribeGameHydration();

      unsubscribeFitnessHydration();

      subscription.remove();
    };

  }, []);

  return null;
}
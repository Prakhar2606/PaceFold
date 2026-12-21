import { useEffect } from 'react';

import {
    AppState,
} from 'react-native';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    AchievementEngine,
} from '@/engines/AchievementEngine';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

export default function AchievementBootstrap() {

  useEffect(() => {

    let processing = false;

    let disposed = false;

    const processAchievements = () => {

      if (processing || disposed) {

        return;
      }

      if (

        !useGamificationStore.persist.hasHydrated() ||

        !useFitnessStore.persist.hasHydrated() ||

        !useFitnessStore.getState()
          .onboardingCompleted

      ) {

        return;
      }

      processing = true;

      try {

        const history =
          useHistoryStore.getState();

        const game =
          useGamificationStore.getState();

        const engine = new AchievementEngine(

          history.records,

          game.transactions
        );

        const eligible =
          engine.getNewlyEligibleAchievements();

        const today =
          GamificationEngine.getLocalDate();

        eligible.forEach(achievement => {

          useGamificationStore

            .getState()

            .awardXP({

              eventId:
                `achievement-${achievement.id}`,

              type: 'achievement',

              title:
                `Achievement: ${achievement.name}`,

              date: today,
            });
        });

      } finally {

        processing = false;
      }
    };

    const unsubscribeGame =

      useGamificationStore.subscribe(

        (state, previousState) => {

          if (

            state.transactions !==
            previousState.transactions

          ) {

            processAchievements();
          }
        }
      );

    const unsubscribeHistory =

      useHistoryStore.subscribe(

        (state, previousState) => {

          if (

            state.records !==
            previousState.records

          ) {

            processAchievements();
          }
        }
      );

    const unsubscribeGameHydration =

      useGamificationStore.persist

        .onFinishHydration(
          processAchievements
        );

    const unsubscribeFitnessHydration =

      useFitnessStore.persist

        .onFinishHydration(
          processAchievements
        );

    const unsubscribeFitness =

      useFitnessStore.subscribe(

        (state, previousState) => {

          if (

            state.onboardingCompleted !==
            previousState.onboardingCompleted

          ) {

            processAchievements();
          }
        }
      );

    const appStateSubscription =

      AppState.addEventListener(

        'change',

        state => {

          if (state === 'active') {

            processAchievements();
          }
        }
      );

    processAchievements();

    return () => {

      disposed = true;

      unsubscribeGame();

      unsubscribeHistory();

      unsubscribeGameHydration();

      unsubscribeFitnessHydration();

      unsubscribeFitness();

      appStateSubscription.remove();
    };

  }, []);

  return null;
}
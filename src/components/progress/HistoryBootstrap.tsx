import { useEffect } from 'react';

import { AppState } from 'react-native';

import { useSessionStore } from '@/store/useSessionStore';

import { useHistoryStore } from '@/store/useHistoryStore';

export default function HistoryBootstrap() {

  useEffect(() => {

    void useHistoryStore
      .getState()
      .loadHistory();

    const unsubscribe =
      useSessionStore.subscribe(
        (state, previousState) => {

          const result = state.result;

          if (!result) {
            return;
          }

          if (
            previousState.result?.id ===
            result.id
          ) {
            return;
          }

          void useHistoryStore
            .getState()
            .saveWorkout(result);
        }
      );

    const currentResult =
      useSessionStore.getState().result;

    if (currentResult) {

      void useHistoryStore
        .getState()
        .saveWorkout(currentResult);
    }

    const appSubscription =
      AppState.addEventListener(
        'change',
        (state) => {

          if (state === 'active') {

            void useHistoryStore
              .getState()
              .retryPending()
              .then(() =>
                useHistoryStore
                  .getState()
                  .loadHistory()
              );
          }
        }
      );

    return () => {

      unsubscribe();

      appSubscription.remove();
    };

  }, []);

  return null;
}
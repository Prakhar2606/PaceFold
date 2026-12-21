import { create } from 'zustand';

import {
    MissionEngine,
} from '@/engines/MissionEngine';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useWorkoutStore,
} from '@/store/useWorkoutStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import type {
    MissionDashboard,
} from '@/types/mission';

interface MissionActionResult {

  success: boolean;

  message: string;
}

interface MissionStore {

  dashboard: MissionDashboard;

  initialized: boolean;

  refreshMissions: () => void;

  completeRecovery: () => MissionActionResult;

  resetMissions: () => void;
}

let processing = false;

const createEmptyDashboard = () =>

  new MissionEngine(
    [],
    [],
    null
  ).generate();

const createEngine = () =>

  new MissionEngine(

    useGamificationStore
      .getState().transactions,

    useHistoryStore
      .getState().records,

    useWorkoutStore
      .getState().weeklyPlan
  );

const isReady = (): boolean => {

  return (

    useGamificationStore.persist.hasHydrated() &&

    useWorkoutStore.persist.hasHydrated() &&

    useFitnessStore.persist.hasHydrated() &&

    useFitnessStore.getState()
      .onboardingCompleted &&

    useHistoryStore.getState().initialized &&

    useWorkoutStore.getState().weeklyPlan !== null
  );
};

export const useMissionStore =
  create<MissionStore>()((set, get) => ({

    dashboard: createEmptyDashboard(),

    initialized: false,

    refreshMissions: () => {

      if (processing || !isReady()) {
        return;
      }

      processing = true;

      try {

        const engine = createEngine();

        const pendingRewards =
          engine.getPendingRewards();

        const today =
          MissionEngine.getLocalDate();

        for (const item of pendingRewards) {

          useGamificationStore
            .getState()
            .awardXP({

              eventId: item.eventId,

              type: 'challenge',

              title: item.mission.title,

              date: today,
            });
        }

        const dashboard =
          createEngine().generate();

        set({

          dashboard,

          initialized: true,
        });

      } finally {

        processing = false;
      }
    },

    completeRecovery: () => {

      if (!isReady()) {

        return {
          success: false,
          message: 'Mission data is still loading.',
        };
      }

      const dashboard =
        createEngine().generate();

      if (!dashboard.isRestDay) {

        return {

          success: false,

          message:
            'Recovery mission is available on scheduled rest days.',
        };
      }

      const today =
        MissionEngine.getLocalDate();

      const result =
        useGamificationStore
          .getState()
          .awardXP({

            eventId: `recovery-${today}`,

            type: 'recovery',

            title: 'Recovery check-in completed',

            date: today,
          });

      get().refreshMissions();

      return {

        success: result.success,

        message: result.success

          ? 'Recovery completed. Great work listening to your body!'

          : 'Recovery already completed today.',
      };
    },

    resetMissions: () => {

      set({

        dashboard: createEmptyDashboard(),

        initialized: false,
      });
    },
  }));
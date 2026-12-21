
import { create } from 'zustand';

import { WorkoutSession } from '@/engines/WorkoutSession';

import type { Workout } from '@/types/workout';

import type {
    RepSource,
    WorkoutSessionResult,
    WorkoutSessionState,
} from '@/types/session';

interface SessionStore {

  session: WorkoutSessionState | null;

  result: WorkoutSessionResult | null;

  progress: number;

  startWorkout: (workout: Workout) => void;

  addRep: (source?: RepSource) => void;

  removeRep: () => void;

  completeSet: () => void;

  tick: () => void;

  pauseWorkout: () => void;

  resumeWorkout: () => void;

  skipRest: () => void;

  addRest: (seconds?: number) => void;

  cancelWorkout: () => void;

  resetSession: () => void;
}

let engine: WorkoutSession | null = null;

export const useSessionStore =
  create<SessionStore>((set) => {

    // Synchronize engine data with React UI.

    const syncState = () => {

      if (!engine) {
        return;
      }

      set({
        session: engine.getState(),
        result: engine.getResult(),
        progress: engine.getProgress(),
      });
    };

    return {

      session: null,

      result: null,

      progress: 0,

      // ==========================
      // START WORKOUT
      // ==========================

      startWorkout: (workout) => {

        if (engine) {

          const current = engine.getState();

          if (
            current.phase !== 'completed' &&
            current.phase !== 'cancelled' &&
            current.phase !== 'idle'
          ) {
            return;
          }
        }

        engine = new WorkoutSession(workout);

        engine.start();

        syncState();
      },

      // ==========================
      // REPETITION CONTROLS
      // ==========================

      addRep: (source = 'manual') => {

        engine?.addRep(source);

        syncState();
      },

      removeRep: () => {

        engine?.removeRep();

        syncState();
      },

      completeSet: () => {

        engine?.completeSetManually();

        syncState();
      },

      // ==========================
      // TIMER
      // ==========================

      tick: () => {

        engine?.tick();

        syncState();
      },

      // ==========================
      // PAUSE / RESUME
      // ==========================

      pauseWorkout: () => {

        engine?.pause();

        syncState();
      },

      resumeWorkout: () => {

        engine?.resume();

        syncState();
      },

      // ==========================
      // REST CONTROLS
      // ==========================

      skipRest: () => {

        engine?.skipRest();

        syncState();
      },

      addRest: (seconds = 15) => {

        engine?.addRest(seconds);

        syncState();
      },

      // ==========================
      // CANCEL SESSION
      // ==========================

      cancelWorkout: () => {

        engine?.cancel();

        syncState();
      },

      // ==========================
      // RESET SESSION
      // ==========================

      resetSession: () => {

        engine = null;

        set({
          session: null,
          result: null,
          progress: 0,
        });
      },
    };
  });

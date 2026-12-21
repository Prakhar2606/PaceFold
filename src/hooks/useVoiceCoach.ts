import { useEffect, useRef } from 'react';

import { AppState } from 'react-native';

import { useSessionStore } from '@/store/useSessionStore';

import { useVoiceStore } from '@/store/useVoiceStore';

import { voiceCoach } from '@/engines/VoiceCoach';

import { getExerciseById } from '@/data/exercises';

import type {
    WorkoutSessionState,
} from '@/types/session';

export function useVoiceCoach(
  suspended = false
): void {

  const session = useSessionStore(
    (state) => state.session
  );

  const settings = useVoiceStore(
    (state) => state.settings
  );

  const previousSession =
    useRef<WorkoutSessionState | null>(
      null
    );

  // STOP SPEECH WHEN APP GOES TO BACKGROUND

  useEffect(() => {

    const subscription =
      AppState.addEventListener(
        'change',
        (state) => {

          if (state !== 'active') {
            void voiceCoach.stop();
          }
        }
      );

    return () => {

      subscription.remove();

      voiceCoach.reset();
    };

  }, []);

  // WORKOUT EVENT ANALYSIS

  useEffect(() => {

    const previous = previousSession.current;

    previousSession.current = session;

    if (
      !settings.enabled ||
      suspended ||
      AppState.currentState === 'background' ||
      AppState.currentState === 'inactive'
    ) {

      void voiceCoach.stop();

      return;
    }

    if (!session) {

      voiceCoach.reset();

      return;
    }

    const item =
      session.workout.exercises[
        session.currentExerciseIndex
      ];

    const exercise = item
      ? getExerciseById(item.exerciseId)
      : undefined;

    const exerciseName =
      exercise?.name ?? 'Exercise';

    const newSession =
      !previous ||
      previous.id !== session.id;

    const phaseChanged =
      newSession ||
      previous?.phase !== session.phase;

    const setChanged =
      newSession ||
      previous?.currentSet !==
        session.currentSet ||
      previous?.currentExerciseIndex !==
        session.currentExerciseIndex;

    const translate = (
      english: string,
      hindi: string
    ) => voiceCoach.translate(
      settings,
      english,
      hindi
    );

    const speak = (
      message: string,
      event: string
    ) => {

      const key = [
        session.id,
        session.currentExerciseIndex,
        session.currentSet,
        session.phase,
        event,
      ].join(':');

      void voiceCoach.speak(
        message,
        settings,
        key
      );
    };

    // ==========================
    // WORKOUT PAUSED
    // ==========================

    if (session.isPaused) {

      if (
        newSession ||
        !previous?.isPaused
      ) {

        speak(
          translate(
            'Workout paused.',
            'वर्कआउट रोक दिया गया है।'
          ),
          `pause-${session.elapsedSeconds}`
        );
      }

      return;
    }

    // ==========================
    // WORKOUT RESUMED
    // ==========================

    if (
      !newSession &&
      previous?.isPaused &&
      !session.isPaused
    ) {

      speak(
        translate(
          'Let us continue.',
          'चलिए फिर से शुरू करते हैं।'
        ),
        `resume-${session.elapsedSeconds}`
      );

      return;
    }

    // ==========================
    // WORKOUT COMPLETED
    // ==========================

    if (
      session.phase === 'completed' &&
      phaseChanged
    ) {

      speak(
        settings.motivationalMessages
          ? translate(
              'Congratulations! You completed your workout. Great job!',
              'बधाई हो! आपने अपना वर्कआउट पूरा कर लिया है। बहुत बढ़िया!'
            )
          : translate(
              'Workout completed.',
              'वर्कआउट पूरा हुआ।'
            ),
        'workout-completed'
      );

      return;
    }

    // ==========================
    // WORKOUT CANCELLED
    // ==========================

    if (
      session.phase === 'cancelled' &&
      phaseChanged
    ) {

      speak(
        translate(
          'Workout ended.',
          'वर्कआउट समाप्त हुआ।'
        ),
        'workout-cancelled'
      );

      return;
    }

    // ==========================
    // PREPARATION COUNTDOWN
    // ==========================

    if (session.phase === 'preparing') {

      if (phaseChanged || setChanged) {

        speak(
          translate(
            'Get ready.',
            'तैयार हो जाइए।'
          ),
          'get-ready'
        );

        return;
      }

      if (
        settings.announceCountdown &&
        session.remainingSeconds > 0 &&
        session.remainingSeconds <= 3 &&
        previous?.remainingSeconds !==
          session.remainingSeconds
      ) {

        speak(
          String(session.remainingSeconds),
          `countdown-${session.remainingSeconds}`
        );
      }

      return;
    }

    // ==========================
    // REST STARTED
    // ==========================

    if (session.phase === 'rest') {

      if (phaseChanged) {

        const message =
          settings.motivationalMessages

            ? translate(
                `Great work! Set ${session.currentSet} completed. Rest for ${session.remainingSeconds} seconds.`,
                `बहुत बढ़िया! सेट ${session.currentSet} पूरा हुआ। ${session.remainingSeconds} सेकंड आराम करें।`
              )

            : translate(
                `Rest for ${session.remainingSeconds} seconds.`,
                `${session.remainingSeconds} सेकंड आराम करें।`
              );

        speak(
          message,
          'rest-started'
        );

        return;
      }

      // REST TIME INCREASED

      if (
        previous &&
        session.remainingSeconds >
          previous.remainingSeconds
      ) {

        speak(
          translate(
            `Rest extended. ${session.remainingSeconds} seconds remaining.`,
            `आराम का समय बढ़ाया गया है। ${session.remainingSeconds} सेकंड बाकी हैं।`
          ),
          `extended-${session.remainingSeconds}`
        );

        return;
      }

      // FIVE SECOND WARNING

      if (
        settings.announceCountdown &&
        previous &&
        previous.remainingSeconds > 5 &&
        session.remainingSeconds <= 5 &&
        session.remainingSeconds > 0
      ) {

        speak(
          translate(
            `${session.remainingSeconds} seconds remaining.`,
            `${session.remainingSeconds} सेकंड बाकी हैं।`
          ),
          'rest-ending'
        );
      }

      return;
    }

    // ==========================
    // EXERCISE STARTED
    // ==========================

    if (
      session.phase === 'exercise' &&
      item
    ) {

      if (phaseChanged || setChanged) {

        const target =
          item.trackingMode === 'duration'

            ? translate(
                `Hold for ${item.durationSeconds} seconds.`,
                `${item.durationSeconds} सेकंड तक होल्ड करें।`
              )

            : translate(
                `${item.reps} repetitions.`,
                `${item.reps} रेप्स करें।`
              );

        speak(
          translate(
            `${exerciseName}. Set ${session.currentSet}. ${target} Begin.`,
            `${exerciseName}। सेट ${session.currentSet}। ${target} शुरू करें।`
          ),
          'exercise-started'
        );

        return;
      }

      // REPETITION ANNOUNCEMENTS

      if (
        settings.announceReps &&
        item.trackingMode === 'reps' &&
        previous &&
        session.currentReps >
          previous.currentReps
      ) {

        speak(
          String(session.currentReps),
          `rep-${session.currentReps}`
        );

        return;
      }

      // TIMED EXERCISE WARNING

      if (
        settings.announceCountdown &&
        item.trackingMode === 'duration' &&
        previous &&
        previous.remainingSeconds > 5 &&
        session.remainingSeconds <= 5 &&
        session.remainingSeconds > 0
      ) {

        speak(
          translate(
            `${session.remainingSeconds} seconds remaining.`,
            `${session.remainingSeconds} सेकंड बाकी हैं।`
          ),
          'hold-ending'
        );
      }
    }

  }, [session, settings, suspended]);
}
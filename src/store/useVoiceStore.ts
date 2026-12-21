import { create } from 'zustand';

import {
    createJSONStorage,
    persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    DEFAULT_VOICE_SETTINGS,
    type VoiceLanguage,
    type VoiceSettings,
} from '@/types/voice';

interface VoiceStore {

  settings: VoiceSettings;

  toggleVoice: () => void;

  setLanguage: (
    language: VoiceLanguage
  ) => void;

  setRate: (rate: number) => void;

  setPitch: (pitch: number) => void;

  toggleRepAnnouncements: () => void;

  toggleCountdown: () => void;

  toggleMotivation: () => void;

  resetSettings: () => void;
}

export const useVoiceStore =
  create<VoiceStore>()(

    persist(

      (set) => ({

        settings: {
          ...DEFAULT_VOICE_SETTINGS,
        },

        toggleVoice: () =>

          set((state) => ({
            settings: {
              ...state.settings,
              enabled: !state.settings.enabled,
            },
          })),

        setLanguage: (language) =>

          set((state) => ({
            settings: {
              ...state.settings,
              language,
            },
          })),

        setRate: (rate) =>

          set((state) => ({
            settings: {
              ...state.settings,
              rate: Number.isFinite(rate)
                ? Math.max(
                    0.5,
                    Math.min(1.5, rate)
                  )
                : 1,
            },
          })),

        setPitch: (pitch) =>

          set((state) => ({
            settings: {
              ...state.settings,
              pitch: Number.isFinite(pitch)
                ? Math.max(
                    0.5,
                    Math.min(1.5, pitch)
                  )
                : 1,
            },
          })),

        toggleRepAnnouncements: () =>

          set((state) => ({
            settings: {
              ...state.settings,
              announceReps:
                !state.settings.announceReps,
            },
          })),

        toggleCountdown: () =>

          set((state) => ({
            settings: {
              ...state.settings,
              announceCountdown:
                !state.settings.announceCountdown,
            },
          })),

        toggleMotivation: () =>

          set((state) => ({
            settings: {
              ...state.settings,
              motivationalMessages:
                !state.settings.motivationalMessages,
            },
          })),

        resetSettings: () =>

          set({
            settings: {
              ...DEFAULT_VOICE_SETTINGS,
            },
          }),

      }),

      {
        name: 'pacefold-voice-settings',

        storage: createJSONStorage(
          () => AsyncStorage
        ),

        version: 1,
      }

    )
  );
import { create } from 'zustand';

import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  FitnessPlan,
  FitnessProfile,
} from '@/types/fitness';

import { FitnessEngine } from '@/engines/FitnessEngine';

const defaultProfile: FitnessProfile = {
  name: '',
  goal: null,
  gender: null,
  age: 0,
  height: 0,
  weight: 0,
  targetWeight: 0,
  fitnessLevel: 'beginner',
  activityLevel: 'sedentary',
  equipment: 'none',
  workoutMinutes: 20,
  workoutDays: 3,
};

interface FitnessState {
  profile: FitnessProfile;
  plan: FitnessPlan | null;
  onboardingCompleted: boolean;

  updateProfile: (
    data: Partial<FitnessProfile>
  ) => void;

  saveUpdatedProfile: (
    profile: FitnessProfile
  ) => void;

  completeOnboarding: (
    plan: FitnessPlan
  ) => void;

  resetProfile: () => void;
}

export const useFitnessStore =
  create<FitnessState>()(
    persist(
      (set) => ({

        profile: { ...defaultProfile },

        plan: null,

        onboardingCompleted: false,

        // Used by existing onboarding
        updateProfile: (data) =>
          set((state) => ({
            profile: {
              ...state.profile,
              ...data,
            },
          })),

        // Used by Edit Profile screen
        saveUpdatedProfile: (profile) => {

          const engine =
            new FitnessEngine(profile);

          const updatedPlan =
            engine.generatePlan();

          set({
            profile: { ...profile },
            plan: updatedPlan,
            onboardingCompleted: true,
          });
        },

        completeOnboarding: (plan) =>
          set({
            plan,
            onboardingCompleted: true,
          }),

        resetProfile: () =>
          set({
            profile: { ...defaultProfile },
            plan: null,
            onboardingCompleted: false,
          }),

      }),

      {
        name: 'pacefold-fitness-storage',

        storage: createJSONStorage(
          () => AsyncStorage
        ),
      }
    )
  );
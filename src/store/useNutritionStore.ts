import { create } from 'zustand';

import {
    createJSONStorage,
    persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { NutritionEngine } from '@/engines/NutritionEngine';

import type { FitnessProfile } from '@/types/fitness';

import type {
    DietPreference,
    NutritionPlan,
    NutritionTargetMode,
    NutritionTargets,
} from '@/types/nutrition';

interface NutritionActionResult {

  success: boolean;

  message: string;
}

interface NutritionState {

  plan: NutritionPlan | null;

  profileSignature: string | null;

  targetMode: NutritionTargetMode;

  customTargets: NutritionTargets | null;

  dietPreference: DietPreference;

  error: string | null;

  ensurePlan: (
    profile: FitnessProfile
  ) => void;

  regeneratePlan: (
    profile: FitnessProfile
  ) => void;

  setDietPreference: (
    preference: DietPreference
  ) => void;

  setCustomTargets: (
    targets: NutritionTargets
  ) => NutritionActionResult;

  useAutomaticTargets: () => void;

  getEffectiveTargets:
    () => NutritionTargets | null;

  resetNutrition: () => void;
}

// ==========================
// PROFILE SIGNATURE
// ==========================

function createProfileSignature(

  profile: FitnessProfile

): string {

  return JSON.stringify({

    age: profile.age,

    gender: profile.gender,

    height: profile.height,

    weight: profile.weight,

    targetWeight: profile.targetWeight,

    goal: profile.goal,

    activityLevel:
      profile.activityLevel,

    fitnessLevel:
      profile.fitnessLevel,

  });
}

// ==========================
// CUSTOM TARGET VALIDATION
// ==========================

function validateTargets(

  targets: NutritionTargets

): NutritionActionResult {

  const values = [

    targets.calories,

    targets.protein,

    targets.carbohydrates,

    targets.fat,

    targets.waterMl,
  ];

  if (
    values.some(
      (value) => !Number.isFinite(value)
    )
  ) {

    return {

      success: false,

      message:
        'Enter valid numeric targets.',
    };
  }

  if (

    targets.calories < 1200 ||

    targets.calories > 6000

  ) {

    return {

      success: false,

      message:
        'Calorie target must be between 1200 and 6000 kcal.',
    };
  }

  if (

    targets.protein <= 0 ||

    targets.carbohydrates <= 0 ||

    targets.fat <= 0

  ) {

    return {

      success: false,

      message:
        'Macronutrient targets must be positive.',
    };
  }

  if (

    targets.waterMl < 1000 ||

    targets.waterMl > 4000

  ) {

    return {

      success: false,

      message:
        'Water target must be between 1000 and 4000 ml.',
    };
  }

  const macroCalories =

    targets.protein * 4 +

    targets.carbohydrates * 4 +

    targets.fat * 9;

  const difference = Math.abs(

    macroCalories - targets.calories

  );

  if (difference > 50) {

    return {

      success: false,

      message:
        'Protein, carbohydrates and fat must match your calorie target within 50 kcal.',
    };
  }

  return {

    success: true,

    message:
      'Nutrition targets updated.',
  };
}

// ==========================
// ZUSTAND STORE
// ==========================

export const useNutritionStore =
  create<NutritionState>()(

    persist(

      (set, get) => ({

        plan: null,

        profileSignature: null,

        targetMode: 'automatic',

        customTargets: null,

        dietPreference: 'no-preference',

        error: null,

        // GENERATE ONLY WHEN REQUIRED

        ensurePlan: (profile) => {

          const signature =
            createProfileSignature(
              profile
            );

          const current = get();

          if (

            current.plan &&

            current.profileSignature ===
              signature

          ) {

            return;
          }

          try {

            const engine =
              new NutritionEngine(
                profile
              );

            const plan =
              engine.generatePlan();

            set({

              plan,

              profileSignature:
                signature,

              targetMode: 'automatic',

              customTargets: null,

              error: null,
            });

          } catch (error) {

            set({

              plan: null,

              profileSignature: null,

              targetMode: 'automatic',

              customTargets: null,

              error:

                error instanceof Error

                  ? error.message

                  : 'Unable to generate nutrition plan.',
            });
          }
        },

        // FORCE REGENERATION

        regeneratePlan: (profile) => {

          try {

            const engine =
              new NutritionEngine(
                profile
              );

            set({

              plan:
                engine.generatePlan(),

              profileSignature:
                createProfileSignature(
                  profile
                ),

              targetMode: 'automatic',

              customTargets: null,

              error: null,
            });

          } catch (error) {

            set({

              plan: null,

              profileSignature: null,

              customTargets: null,

              targetMode: 'automatic',

              error:

                error instanceof Error

                  ? error.message

                  : 'Unable to regenerate nutrition plan.',
            });
          }
        },

        // DIET PREFERENCE

        setDietPreference: (preference) => {

          set({

            dietPreference:
              preference,
          });
        },

        // CUSTOM NUTRITION TARGETS

        setCustomTargets: (targets) => {

          if (!get().plan) {

            return {

              success: false,

              message:
                'Generate your nutrition plan first.',
            };
          }

          const validation =
            validateTargets(targets);

          if (!validation.success) {

            return validation;
          }

          set({

            customTargets: {
              ...targets,
            },

            targetMode: 'custom',

            error: null,
          });

          return validation;
        },

        // RESTORE AUTOMATIC TARGETS

        useAutomaticTargets: () => {

          set({

            targetMode: 'automatic',

            customTargets: null,
          });
        },

        // GET ACTIVE TARGETS

        getEffectiveTargets: () => {

          const state = get();

          if (

            state.targetMode === 'custom' &&

            state.customTargets

          ) {

            return state.customTargets;
          }

          return state.plan?.targets ?? null;
        },

        // RESET NUTRITION

        resetNutrition: () => {

          set({

            plan: null,

            profileSignature: null,

            targetMode: 'automatic',

            customTargets: null,

            dietPreference:
              'no-preference',

            error: null,
          });
        },

      }),

      {

        name:
          'pacefold-nutrition-storage',

        storage: createJSONStorage(

          () => AsyncStorage

        ),

        version: 1,

        partialize: (state) => ({

          plan: state.plan,

          profileSignature:
            state.profileSignature,

          targetMode:
            state.targetMode,

          customTargets:
            state.customTargets,

          dietPreference:
            state.dietPreference,
        }),
      }

    )
  );
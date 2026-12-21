
import { useState } from 'react';

import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import {
    Activity,
    ArrowLeft,
    Building2,
    CheckCircle2,
    Dumbbell,
    Flame,
    Footprints,
    HeartPulse,
    House,
    Sparkles,
    UserRound,
    Zap,
} from 'lucide-react-native';

import AppButton from '@/components/common/AppButton';

import SelectionCard from '@/components/onboarding/SelectionCard';

import { useFitnessStore } from '@/store/useFitnessStore';

import { FitnessEngine } from '@/engines/FitnessEngine';

import {
    ActivityLevel,
    Equipment,
    FitnessGoal,
    FitnessLevel,
    Gender,
} from '@/types/fitness';

const TOTAL_STEPS = 6;

const goalOptions = [
  {
    id: 'fat-loss',
    title: 'Lose weight',
    description: 'Build sustainable fitness habits',
    icon: Flame,
  },
  {
    id: 'muscle-gain',
    title: 'Build muscle',
    description: 'Become stronger every day',
    icon: Dumbbell,
  },
  {
    id: 'lean',
    title: 'Get lean & toned',
    description: 'Improve body composition',
    icon: Zap,
  },
  {
    id: 'healthy',
    title: 'Stay healthy',
    description: 'Feel better and move more',
    icon: HeartPulse,
  },
] as const;

const equipmentOptions = [
  {
    id: 'none',
    title: 'No equipment',
    icon: Footprints,
  },
  {
    id: 'dumbbells',
    title: 'Dumbbells',
    icon: Dumbbell,
  },
  {
    id: 'home-gym',
    title: 'Home gym',
    icon: House,
  },
  {
    id: 'full-gym',
    title: 'Full gym',
    icon: Building2,
  },
] as const;

interface InputFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  numeric?: boolean;
  onChange: (value: string) => void;
}

function InputField({
  label,
  value,
  placeholder,
  numeric = false,
  onChange,
}: InputFieldProps) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#69746B"
        keyboardType={
          numeric ? 'decimal-pad' : 'default'
        }
        style={styles.input}
      />
    </View>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();

  const [step, setStep] = useState(1);

  const {
    profile,
    updateProfile,
    completeOnboarding,
  } = useFitnessStore();

  const [age, setAge] = useState(
    profile.age ? String(profile.age) : ''
  );

  const [height, setHeight] = useState(
    profile.height ? String(profile.height) : ''
  );

  const [weight, setWeight] = useState(
    profile.weight ? String(profile.weight) : ''
  );

  const [target, setTarget] = useState(
    profile.targetWeight
      ? String(profile.targetWeight)
      : ''
  );

  const engine = new FitnessEngine(profile);
  const plan = engine.generatePlan();

  const isValid = (): boolean => {
    switch (step) {
      case 1:
        return profile.goal !== null;

      case 2:
        return (
          profile.name.trim().length >= 2 &&
          Number.isInteger(Number(age)) &&
          Number(age) >= 18 &&
          Number(age) <= 100 &&
          profile.gender !== null
        );

      case 3:
        return (
          Number(height) >= 100 &&
          Number(height) <= 250 &&
          Number(weight) >= 30 &&
          Number(weight) <= 350
        );

      case 4:
        return (
          Number(target) >= 30 &&
          Number(target) <= 350 &&
          Number(target) /
            Math.pow(profile.height / 100, 2)
            >= 18.5
        );

      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!isValid()) return;

    if (step === 2) {
      updateProfile({
        age: Number(age),
      });
    }

    if (step === 3) {
      updateProfile({
        height: Number(height),
        weight: Number(weight),
      });
    }

    if (step === 4) {
      updateProfile({
        targetWeight: Number(target),
      });
    }

    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    } else {
      const latestProfile =
        useFitnessStore.getState().profile;

      const fitnessEngine =
        new FitnessEngine(latestProfile);

      completeOnboarding(
        fitnessEngine.generatePlan()
      );

      router.replace('./dashboard');
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.back();
    }
  };

  const renderHeading = (
    title: string,
    description: string
  ) => (
    <View style={styles.headingSection}>
      <Text style={styles.heading}>
        {title}
      </Text>

      <Text style={styles.description}>
        {description}
      </Text>
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            {renderHeading(
              "What's your main goal?",
              'We will personalize your fitness journey around you.'
            )}

            {goalOptions.map((item) => (
              <SelectionCard
                key={item.id}
                title={item.title}
                description={item.description}
                icon={item.icon}
                selected={
                  profile.goal === item.id
                }
                onPress={() =>
                  updateProfile({
                    goal: item.id as FitnessGoal,
                  })
                }
              />
            ))}
          </>
        );

      case 2:
        return (
          <>
            {renderHeading(
              "Let's get to know you.",
              'A little information goes a long way.'
            )}

            <InputField
              label="Your name"
              value={profile.name}
              placeholder="Enter your name"
              onChange={(name) =>
                updateProfile({ name })
              }
            />

            <InputField
              label="Age (18+)"
              value={age}
              numeric
              placeholder="Enter your age"
              onChange={setAge}
            />

            <Text style={styles.label}>
              Gender
            </Text>

            {([
              ['male', 'Male'],
              ['female', 'Female'],
              ['other', 'Other'],
              [
                'prefer-not-to-say',
                'Prefer not to say',
              ],
            ] as const).map(([id, title]) => (
              <SelectionCard
                key={id}
                title={title}
                icon={UserRound}
                selected={profile.gender === id}
                onPress={() =>
                  updateProfile({
                    gender: id as Gender,
                  })
                }
              />
            ))}
          </>
        );

      case 3:
        return (
          <>
            {renderHeading(
              'Your starting point.',
              'Every transformation starts somewhere.'
            )}

            <InputField
              label="Height (cm)"
              value={height}
              placeholder="e.g. 168"
              numeric
              onChange={setHeight}
            />

            <InputField
              label="Current weight (kg)"
              value={weight}
              placeholder="e.g. 80"
              numeric
              onChange={setWeight}
            />

            <View style={styles.infoCard}>
              <HeartPulse
                size={25}
                color="#69D9C3"
              />

              <Text style={styles.description}>
                Your measurements are private
                and stored on this device.
              </Text>
            </View>
          </>
        );

      case 4:
        return (
          <>
            {renderHeading(
              'Define your evolution.',
              'Set a realistic and sustainable target.'
            )}

            <InputField
              label="Target weight (kg)"
              value={target}
              numeric
              placeholder="e.g. 73"
              onChange={setTarget}
            />

            {Number(target) > 0 &&
              Number(target) /
                Math.pow(profile.height / 100, 2)
                < 18.5 && (
                <Text style={styles.warning}>
                  Please choose a target within
                  a healthy weight range.
                </Text>
              )}

            <Text style={styles.label}>
              Fitness experience
            </Text>

            {([
              'beginner',
              'intermediate',
              'advanced',
            ] as FitnessLevel[]).map((level) => (
              <SelectionCard
                key={level}
                title={
                  level.charAt(0).toUpperCase() +
                  level.slice(1)
                }
                icon={Activity}
                selected={
                  profile.fitnessLevel === level
                }
                onPress={() =>
                  updateProfile({
                    fitnessLevel: level,
                  })
                }
              />
            ))}
          </>
        );

      case 5:
        return (
          <>
            {renderHeading(
              'Fitness that fits your life.',
              'Tell us what works for your routine.'
            )}

            <Text style={styles.label}>
              Available equipment
            </Text>

            {equipmentOptions.map((item) => (
              <SelectionCard
                key={item.id}
                title={item.title}
                icon={item.icon}
                selected={
                  profile.equipment === item.id
                }
                onPress={() =>
                  updateProfile({
                    equipment: item.id as Equipment,
                  })
                }
              />
            ))}

            <Text style={styles.label}>
              Daily workout duration
            </Text>

            <View style={styles.chipRow}>
              {[15, 20, 30, 45, 60].map(
                (minutes) => (
                  <Pressable
                    key={minutes}
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked:
                        profile.workoutMinutes
                        === minutes,
                    }}
                    onPress={() =>
                      updateProfile({
                        workoutMinutes: minutes,
                      })
                    }
                    style={[
                      styles.chip,
                      profile.workoutMinutes
                        === minutes &&
                        styles.selectedChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        profile.workoutMinutes
                          === minutes &&
                          styles.selectedChipText,
                      ]}
                    >
                      {minutes}m
                    </Text>
                  </Pressable>
                )
              )}
            </View>

            <Text style={styles.label}>
              Workout days per week
            </Text>

            <View style={styles.chipRow}>
              {[2, 3, 4, 5, 6].map((days) => (
                <Pressable
                  key={days}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked:
                      profile.workoutDays === days,
                  }}
                  onPress={() =>
                    updateProfile({
                      workoutDays: days,
                    })
                  }
                  style={[
                    styles.chip,
                    profile.workoutDays === days &&
                      styles.selectedChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      profile.workoutDays === days &&
                        styles.selectedChipText,
                    ]}
                  >
                    {days}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>
              Daily activity level
            </Text>

            {([
              ['sedentary', 'Mostly sitting'],
              ['light', 'Lightly active'],
              ['moderate', 'Moderately active'],
              ['active', 'Very active'],
            ] as const).map(([id, title]) => (
              <SelectionCard
                key={id}
                title={title}
                icon={Footprints}
                selected={
                  profile.activityLevel === id
                }
                onPress={() =>
                  updateProfile({
                    activityLevel:
                      id as ActivityLevel,
                  })
                }
              />
            ))}
          </>
        );

      case 6:
        return (
          <>
            <View style={styles.successIcon}>
              <CheckCircle2
                size={64}
                color="#B6F43B"
                strokeWidth={1.5}
              />
            </View>

            {renderHeading(
              `You're ready, ${profile.name}!`,
              'Your starting fitness plan is ready.'
            )}

            <View style={styles.planCard}>
              <Sparkles
                size={30}
                color="#B6F43B"
              />

              <Text style={styles.planTitle}>
                {plan.planName}
              </Text>

              <Text style={styles.description}>
                {plan.description}
              </Text>

              <View style={styles.divider} />

              {[
                [
                  'Workout duration',
                  `${plan.workoutMinutes} min`,
                ],
                [
                  'Weekly sessions',
                  `${plan.workoutDays} days`,
                ],
                [
                  'Weekly training',
                  `${plan.weeklyWorkoutMinutes} min`,
                ],
                [
                  'Current BMI',
                  String(plan.bmi),
                ],
              ].map(([label, value]) => (
                <View
                  key={label}
                  style={styles.planRow}
                >
                  <Text style={styles.description}>
                    {label}
                  </Text>

                  <Text style={styles.value}>
                    {value}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.description}>
              This is a starting fitness schedule,
              not medical advice. Adjust intensity
              according to your comfort and health.
            </Text>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={handleBack}
            style={styles.backButton}
          >
            <ArrowLeft
              size={23}
              color="#F5F7F5"
            />
          </Pressable>

          <Text style={styles.stepText}>
            STEP {String(step).padStart(2, '0')}
            {' / 06'}
          </Text>
        </View>

        <View style={styles.progressRow}>
          {Array.from({
            length: TOTAL_STEPS,
          }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressSegment,
                index < step &&
                  styles.activeSegment,
              ]}
            />
          ))}
        </View>

        <ScrollView
          key={step}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={
            styles.scrollContent
          }
        >
          <Animated.View
            entering={FadeInDown.duration(350)}
            style={styles.stepContent}
          >
            {renderStep()}
          </Animated.View>
        </ScrollView>

        <View style={styles.footer}>
          <AppButton
            title={
              step === TOTAL_STEPS
                ? "Let's begin"
                : 'Continue'
            }
            disabled={!isValid()}
            onPress={handleNext}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101211',
    paddingHorizontal: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },

  backButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#A4AAA5',
    fontSize: 12,
    letterSpacing: 1,
  },

  progressRow: {
    flexDirection: 'row',
    gap: 5,
  },

  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#343B34',
  },

  activeSegment: {
    backgroundColor: '#B6F43B',
  },

  scrollContent: {
    paddingTop: 30,
    paddingBottom: 24,
  },

  stepContent: {
    gap: 14,
  },

  headingSection: {
    gap: 12,
    marginBottom: 14,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1,
  },

  description: {
    fontFamily: 'Inter_400Regular',
    color: '#A4AAA5',
    fontSize: 14,
    lineHeight: 22,
    flexShrink: 1,
  },

  inputGroup: {
    gap: 10,
    marginBottom: 8,
  },

  label: {
    fontFamily: 'Inter_600SemiBold',
    color: '#F5F7F5',
    fontSize: 14,
    marginTop: 5,
  },

  input: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    paddingHorizontal: 18,
    color: '#F5F7F5',
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1D302C',
    borderRadius: 18,
    padding: 16,
  },

  warning: {
    color: '#F3A85B',
    fontSize: 13,
    lineHeight: 20,
  },

  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    flexGrow: 1,
    paddingVertical: 15,
    paddingHorizontal: 14,
    backgroundColor: '#232725',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
  },

  selectedChip: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  chipText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#F5F7F5',
    fontSize: 14,
  },

  selectedChipText: {
    color: '#101211',
  },

  successIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#222F1A',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },

  planCard: {
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#405332',
    padding: 22,
    borderRadius: 24,
    gap: 14,
  },

  planTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: '#B6F43B',
    fontSize: 27,
  },

  divider: {
    height: 1,
    backgroundColor: '#343B34',
  },

  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  value: {
    fontFamily: 'Inter_700Bold',
    color: '#F5F7F5',
    fontSize: 15,
  },

  footer: {
    paddingVertical: 16,
  },
});

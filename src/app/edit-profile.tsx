import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    BackHandler,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    Redirect,
    Stack,
    useFocusEffect,
    useRouter,
} from 'expo-router';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import {
    Activity,
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    Check,
    Dumbbell,
    Flame,
    HeartPulse,
    RefreshCw,
    Ruler,
    ShieldCheck,
    Target,
    UserRound,
    Weight,
} from 'lucide-react-native';

// ==============================
// STORES
// ==============================

import { useFitnessStore } from '@/store/useFitnessStore';
import { useNutritionStore } from '@/store/useNutritionStore';
import { useSessionStore } from '@/store/useSessionStore';
import { useWorkoutStore } from '@/store/useWorkoutStore';

// ==============================
// ENGINES
// ==============================

import {
    ProfileUpdateEngine,
} from '@/engines/ProfileUpdateEngine';

// ==============================
// TYPES
// ==============================

import type {
    ActivityLevel,
    Equipment,
    FitnessGoal,
    FitnessLevel,
    FitnessProfile,
    Gender,
} from '@/types/fitness';

// ==============================
// COMPONENTS
// ==============================

import AppButton from '@/components/common/AppButton';
import ProfileInput from '@/components/profile/ProfileInput';
import ProfileOption from '@/components/profile/ProfileOption';

// ==============================
// CONSTANTS
// ==============================

const GOALS = [
  {
    value: 'fat-loss' as FitnessGoal,
    title: 'Lose fat',
    description: 'Build sustainable fitness habits.',
    icon: Flame,
  },
  {
    value: 'muscle-gain' as FitnessGoal,
    title: 'Build muscle',
    description: 'Improve strength and muscle development.',
    icon: Dumbbell,
  },
  {
    value: 'lean' as FitnessGoal,
    title: 'Get lean & toned',
    description: 'Combine strength and cardiovascular fitness.',
    icon: Activity,
  },
  {
    value: 'healthy' as FitnessGoal,
    title: 'Stay healthy',
    description: 'Improve movement and everyday wellness.',
    icon: HeartPulse,
  },
];

const GENDERS: {
  value: Gender;
  title: string;
}[] = [
  {
    value: 'male',
    title: 'Male',
  },
  {
    value: 'female',
    title: 'Female',
  },
  {
    value: 'other',
    title: 'Other',
  },
  {
    value: 'prefer-not-to-say',
    title: 'Prefer not to say',
  },
];

const FITNESS_LEVELS: {
  value: FitnessLevel;
  title: string;
  description: string;
}[] = [
  {
    value: 'beginner',
    title: 'Beginner',
    description: 'New to regular exercise.',
  },
  {
    value: 'intermediate',
    title: 'Intermediate',
    description: 'Some consistent training experience.',
  },
  {
    value: 'advanced',
    title: 'Advanced',
    description: 'Experienced with structured workouts.',
  },
];

const ACTIVITY_LEVELS: {
  value: ActivityLevel;
  title: string;
  description: string;
}[] = [
  {
    value: 'sedentary',
    title: 'Sedentary',
    description: 'Mostly sitting during the day.',
  },
  {
    value: 'light',
    title: 'Lightly active',
    description: 'Some walking and daily movement.',
  },
  {
    value: 'moderate',
    title: 'Moderately active',
    description: 'Regular movement or exercise.',
  },
  {
    value: 'active',
    title: 'Very active',
    description: 'High daily physical activity.',
  },
];

const EQUIPMENT_OPTIONS: {
  value: Equipment;
  title: string;
  description: string;
}[] = [
  {
    value: 'none',
    title: 'No equipment',
    description: 'Bodyweight exercises.',
  },
  {
    value: 'dumbbells',
    title: 'Dumbbells',
    description: 'Home resistance training.',
  },
  {
    value: 'home-gym',
    title: 'Home gym',
    description: 'Home workout setup.',
  },
  {
    value: 'full-gym',
    title: 'Full gym',
    description: 'Access to gym equipment.',
  },
];

const WORKOUT_DAYS = [2, 3, 4, 5, 6];

const WORKOUT_MINUTES = [15, 20, 30, 45, 60];

// ==============================
// SECTION HEADER COMPONENT
// ==============================

interface SectionHeaderProps {
  number: string;
  title: string;
  description?: string;
}

function SectionHeader({
  number,
  title,
  description,
}: SectionHeaderProps) {

  return (
    <View style={styles.sectionHeader}>

      <Text style={styles.sectionNumber}>
        {number}
      </Text>

      <View style={styles.flex}>

        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        {description && (
          <Text style={styles.subtitle}>
            {description}
          </Text>
        )}

      </View>

    </View>
  );
}

// ==============================
// MAIN SCREEN
// ==============================

export default function EditProfileScreen() {

  const profile = useFitnessStore(
    state => state.profile
  );

  const onboardingCompleted = useFitnessStore(
    state => state.onboardingCompleted
  );

  const [hydrated, setHydrated] = useState(
    useFitnessStore.persist.hasHydrated() &&
    useWorkoutStore.persist.hasHydrated() &&
    useNutritionStore.persist.hasHydrated()
  );

  // ==============================
  // STORE HYDRATION
  // ==============================

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(
        useFitnessStore.persist.hasHydrated() &&
        useWorkoutStore.persist.hasHydrated() &&
        useNutritionStore.persist.hasHydrated()
      );

    };

    const subscriptions = [

      useFitnessStore.persist.onFinishHydration(
        checkHydration
      ),

      useWorkoutStore.persist.onFinishHydration(
        checkHydration
      ),

      useNutritionStore.persist.onFinishHydration(
        checkHydration
      ),

    ];

    checkHydration();

    return () => {

      subscriptions.forEach(
        unsubscribe => unsubscribe()
      );

    };

  }, []);

  // ==============================
  // LOADING STATE
  // ==============================

  if (!hydrated) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.subtitle}>
          Loading your profile...
        </Text>

      </View>

    );
  }

  // ==============================
  // ROUTE GUARD
  // ==============================

  if (!onboardingCompleted) {
    return <Redirect href="/" />;
  }

  return (

    <>

      <Stack.Screen
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />

      <EditProfileForm
        initialProfile={profile}
      />

    </>

  );
}

// ==============================
// EDIT PROFILE FORM
// ==============================

interface EditProfileFormProps {
  initialProfile: FitnessProfile;
}

function EditProfileForm({
  initialProfile,
}: EditProfileFormProps) {

  const router = useRouter();

  // Prevent duplicate navigation and saving.

  const exitingRef = useRef(false);

  const savingRef = useRef(false);

  const alertOpenRef = useRef(false);

  // ==============================
  // ORIGINAL PROFILE
  // ==============================

  const [originalProfile] = useState(
    () => ({ ...initialProfile })
  );

  const engine = useMemo(

    () => new ProfileUpdateEngine(
      originalProfile
    ),

    [originalProfile]

  );

  // ==============================
  // PERSONAL INFORMATION
  // ==============================

  const [name, setName] = useState(
    originalProfile.name
  );

  const [age, setAge] = useState(
    String(originalProfile.age)
  );

  const [gender, setGender] =
    useState<Gender | null>(
      originalProfile.gender
    );

  const [height, setHeight] = useState(
    String(originalProfile.height)
  );

  const [weight, setWeight] = useState(
    String(originalProfile.weight)
  );

  const [targetWeight, setTargetWeight] =
    useState(
      String(originalProfile.targetWeight)
    );

  // ==============================
  // FITNESS PREFERENCES
  // ==============================

  const [goal, setGoal] =
    useState<FitnessGoal | null>(
      originalProfile.goal
    );

  const [fitnessLevel, setFitnessLevel] =
    useState<FitnessLevel>(
      originalProfile.fitnessLevel
    );

  const [activityLevel, setActivityLevel] =
    useState<ActivityLevel>(
      originalProfile.activityLevel
    );

  const [equipment, setEquipment] =
    useState<Equipment>(
      originalProfile.equipment
    );

  const [workoutDays, setWorkoutDays] =
    useState(
      originalProfile.workoutDays
    );

  const [workoutMinutes, setWorkoutMinutes] =
    useState(
      originalProfile.workoutMinutes
    );

  // ==============================
  // UI STATE
  // ==============================

  const [saving, setSaving] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [errors, setErrors] =
    useState<string[]>([]);

  // ==============================
  // BUILD UPDATED PROFILE
  // ==============================

  const updatedProfile: FitnessProfile = {

    name: name.trim(),

    age: Number(age),

    gender,

    height: Number(height),

    weight: Number(weight),

    targetWeight: Number(targetWeight),

    goal,

    fitnessLevel,

    activityLevel,

    equipment,

    workoutDays,

    workoutMinutes,

  };

  const changes =
    engine.detectChanges(updatedProfile);

  const hasUnsavedChanges =
    changes.hasChanges && !saved;

  // ==============================
  // LIVE BMI CALCULATION
  // ==============================

  const bmi = engine.calculateBMI(
    Number(weight),
    Number(height)
  );

  const targetBMI = engine.calculateBMI(
    Number(targetWeight),
    Number(height)
  );

  const weightDifference =
    Number(targetWeight) - Number(weight);

  const initials =

    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(
        word => word.charAt(0).toUpperCase()
      )
      .join('') || '?';

  // ==============================
  // SAFE SCREEN EXIT
  // ==============================

  const exitScreen = useCallback(() => {

    if (exitingRef.current) {
      return;
    }

    exitingRef.current = true;

    if (router.canGoBack()) {

      router.back();

    } else {

      router.replace('/profile');

    }

  }, [router]);

  // ==============================
  // HANDLE BACK BUTTON
  // ==============================

  const handleBack = useCallback(() => {

    if (
      savingRef.current ||
      exitingRef.current ||
      alertOpenRef.current
    ) {
      return;
    }

    if (!hasUnsavedChanges) {

      exitScreen();

      return;

    }

    alertOpenRef.current = true;

    Alert.alert(

      'Discard changes?',

      'Your profile changes have not been saved.',

      [

        {
          text: 'Keep editing',

          style: 'cancel',

          onPress: () => {

            alertOpenRef.current = false;

          },
        },

        {
          text: 'Discard',

          style: 'destructive',

          onPress: () => {

            alertOpenRef.current = false;

            exitScreen();

          },
        },

      ],

      {
        cancelable: true,

        onDismiss: () => {

          alertOpenRef.current = false;

        },
      }

    );

  }, [
    hasUnsavedChanges,
    exitScreen,
  ]);

  // ==============================
  // ANDROID HARDWARE BACK BUTTON
  // ==============================

  useFocusEffect(

    useCallback(() => {

      if (Platform.OS !== 'android') {
        return;
      }

      const subscription =
        BackHandler.addEventListener(

          'hardwareBackPress',

          () => {

            handleBack();

            return true;

          }

        );

      return () => {

        subscription.remove();

      };

    }, [handleBack])

  );

  // ==============================
  // CHECK ACTIVE WORKOUT
  // ==============================

  const hasActiveWorkout = (): boolean => {

    const session =
      useSessionStore.getState().session;

    if (!session) {
      return false;
    }

    return [

      'preparing',
      'exercise',
      'rest',

    ].includes(session.phase);

  };

  // ==============================
  // SAVE PROFILE
  // ==============================

  const performSave = () => {

    if (
      savingRef.current ||
      exitingRef.current ||
      saved
    ) {
      return;
    }

    if (
      changes.workoutChanged &&
      hasActiveWorkout()
    ) {

      Alert.alert(

        'Workout in progress',

        'Finish your current workout before changing your training preferences.'

      );

      return;

    }

    savingRef.current = true;

    setSaving(true);

    try {

      const fitnessStore =
        useFitnessStore.getState();

      const workoutStore =
        useWorkoutStore.getState();

      const nutritionStore =
        useNutritionStore.getState();

      // ==========================
      // UPDATE WORKOUT PLAN
      // ==========================

      if (changes.workoutChanged) {

        workoutStore.regeneratePlan(
          updatedProfile
        );

      }

      // ==========================
      // UPDATE NUTRITION PLAN
      // ==========================

      if (changes.nutritionChanged) {

        nutritionStore.ensurePlan(
          updatedProfile
        );

      }

      // ==========================
      // SAVE FITNESS PROFILE
      // ==========================

      fitnessStore.saveUpdatedProfile(
        updatedProfile
      );

      setSaved(true);

      void Haptics.notificationAsync(

        Haptics.NotificationFeedbackType.Success

      ).catch(() => {});

      alertOpenRef.current = true;

      Alert.alert(

        'Profile updated',

        changes.workoutChanged

          ? 'Your profile and personalized training plan have been updated.'

          : 'Your profile changes have been saved.',

        [

          {
            text: 'Done',

            onPress: () => {

              alertOpenRef.current = false;

              exitScreen();

            },
          },

        ],

        {
          cancelable: false,
        }

      );

    } catch (error) {

      console.error(
        'Profile update failed:',
        error
      );

      Alert.alert(

        'Unable to complete update',

        'Some changes may have been applied. Reopen your profile and verify your saved settings before trying again.'

      );

    } finally {

      savingRef.current = false;

      setSaving(false);

    }

  };

  // ==============================
  // VALIDATE BEFORE SAVING
  // ==============================

  const handleSave = () => {

    if (
      savingRef.current ||
      alertOpenRef.current ||
      exitingRef.current ||
      saved
    ) {
      return;
    }

    setErrors([]);

    const validation =
      engine.validate(updatedProfile);

    if (!validation.valid) {

      setErrors(validation.errors);

      void Haptics.notificationAsync(

        Haptics.NotificationFeedbackType.Error

      ).catch(() => {});

      Alert.alert(

        'Review your profile',

        validation.errors.join('\n\n')

      );

      return;

    }

    if (!changes.hasChanges) {

      exitScreen();

      return;

    }

    // ==========================
    // CONFIRM PLAN REGENERATION
    // ==========================

    if (changes.workoutChanged) {

      if (hasActiveWorkout()) {

        Alert.alert(

          'Workout in progress',

          'Please finish your current workout before updating your training plan.'

        );

        return;

      }

      alertOpenRef.current = true;

      Alert.alert(

        'Update your fitness plan?',

        'Your weekly workout plan will be regenerated. Any manually added or customized exercises in the current plan will be replaced.\n\nYour workout history, XP, achievements and food diary will remain saved.',

        [

          {
            text: 'Cancel',

            style: 'cancel',

            onPress: () => {

              alertOpenRef.current = false;

            },
          },

          {
            text: 'Update plan',

            onPress: () => {

              alertOpenRef.current = false;

              performSave();

            },
          },

        ],

        {
          cancelable: true,

          onDismiss: () => {

            alertOpenRef.current = false;

          },
        }

      );

      return;

    }

    performSave();

  };

  // ==============================
  // MAIN UI
  // ==============================

  return (

    <SafeAreaView style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>

        <Pressable

          style={styles.headerButton}

          accessibilityRole="button"

          accessibilityLabel="Go back"

          onPress={handleBack}

          disabled={saving}

        >

          <ArrowLeft
            size={24}
            color="#F5F7F5"
          />

        </Pressable>

        <View style={styles.flex}>

          <Text style={styles.headerTitle}>
            Edit profile
          </Text>

          <Text style={styles.eyebrow}>
            MAKE IT YOURS
          </Text>

        </View>

        <Pressable

          style={[
            styles.saveIcon,

            (saving || !hasUnsavedChanges) &&
              styles.disabledButton,
          ]}

          accessibilityRole="button"

          accessibilityLabel="Save profile"

          disabled={
            saving || !hasUnsavedChanges
          }

          onPress={handleSave}

        >

          <Check
            size={25}
            color="#101211"
          />

        </Pressable>

      </View>

      <KeyboardAvoidingView

        style={styles.flex}

        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }

      >

        <ScrollView

          showsVerticalScrollIndicator={false}

          keyboardShouldPersistTaps="handled"

          contentContainerStyle={styles.content}

        >

          {/* PROFILE PREVIEW */}

          <Animated.View
            entering={FadeInDown.duration(400)}
          >

            <LinearGradient

              colors={[
                '#304320',
                '#232D20',
                '#191D1A',
              ]}

              style={styles.heroCard}

            >

              <View style={styles.avatar}>

                <Text style={styles.avatarText}>
                  {initials}
                </Text>

              </View>

              <Text style={styles.heroName}>
                {name.trim() || 'Champion'}
              </Text>

              <Text style={styles.subtitle}>
                Your goals evolve. So do we.
              </Text>

            </LinearGradient>

          </Animated.View>

          {/* PERSONAL INFORMATION */}

          <View style={styles.section}>

            <SectionHeader

              number="01"

              title="Personal information"

              description="Keep your personal details up to date."

            />

            <ProfileInput

              label="Full name"

              value={name}

              onChangeText={setName}

              icon={UserRound}

              placeholder="Enter your name"

            />

            <ProfileInput

              label="Age"

              value={age}

              onChangeText={setAge}

              icon={CalendarDays}

              keyboardType="number-pad"

              maxLength={3}

              unit="years"

            />

            <Text style={styles.label}>
              Gender
            </Text>

            {GENDERS.map(option => (

              <ProfileOption

                key={option.value}

                title={option.title}

                selected={
                  gender === option.value
                }

                onPress={() =>
                  setGender(option.value)
                }

              />

            ))}

          </View>

          {/* BODY MEASUREMENTS */}

          <View style={styles.section}>

            <SectionHeader

              number="02"

              title="Body measurements"

              description="Used for personalized fitness estimates."

            />

            <ProfileInput

              label="Height"

              value={height}

              onChangeText={setHeight}

              icon={Ruler}

              keyboardType="decimal-pad"

              maxLength={6}

              unit="cm"

            />

            <ProfileInput

              label="Current weight"

              value={weight}

              onChangeText={setWeight}

              icon={Weight}

              keyboardType="decimal-pad"

              maxLength={6}

              unit="kg"

            />

            <ProfileInput

              label="Target weight"

              value={targetWeight}

              onChangeText={setTargetWeight}

              icon={Target}

              keyboardType="decimal-pad"

              maxLength={6}

              unit="kg"

            />

            {/* LIVE BMI PREVIEW */}

            <View style={styles.metricCard}>

              <Text style={styles.eyebrow}>
                LIVE FITNESS ESTIMATES
              </Text>

              <View style={styles.row}>

                <View style={styles.metricBox}>

                  <Text style={styles.label}>
                    Current BMI
                  </Text>

                  <Text style={styles.metricValue}>

                    {
                      bmi > 0
                        ? bmi.toFixed(1)
                        : '--'
                    }

                  </Text>

                </View>

                <View style={styles.metricBox}>

                  <Text style={styles.label}>
                    Target BMI
                  </Text>

                  <Text

                    style={[
                      styles.metricValue,

                      targetBMI > 0 &&
                        targetBMI < 18.5 &&
                        styles.warningText,
                    ]}

                  >

                    {
                      targetBMI > 0
                        ? targetBMI.toFixed(1)
                        : '--'
                    }

                  </Text>

                </View>

              </View>

              <View style={styles.divider} />

              <Text style={styles.subtitle}>

                {

                  Number(weight) > 0 &&
                  Number(targetWeight) > 0 &&
                  Number.isFinite(weightDifference)

                    ? `Target weight difference: ${Math.abs(
                        weightDifference
                      ).toFixed(1)} kg`

                    : 'Enter valid body measurements.'

                }

              </Text>

              {targetBMI > 0 &&
                targetBMI < 18.5 && (

                  <Text style={styles.warningText}>

                    Your target BMI is below 18.5.
                    Please review your target weight.

                  </Text>

                )}

              <Text style={styles.smallText}>

                BMI is a general screening estimate,
                not a direct measurement of body fat.

              </Text>

            </View>

          </View>

          {/* FITNESS GOALS */}

          <View style={styles.section}>

            <SectionHeader

              number="03"

              title="Fitness objective"

              description="What would you like to achieve?"

            />

            {GOALS.map(option => (

              <ProfileOption

                key={option.value}

                title={option.title}

                description={option.description}

                icon={option.icon}

                selected={
                  goal === option.value
                }

                onPress={() =>
                  setGoal(option.value)
                }

              />

            ))}

          </View>

          {/* EXPERIENCE LEVEL */}

          <View style={styles.section}>

            <SectionHeader

              number="04"

              title="Experience level"

              description="Choose your current training experience."

            />

            {FITNESS_LEVELS.map(option => (

              <ProfileOption

                key={option.value}

                title={option.title}

                description={option.description}

                selected={
                  fitnessLevel === option.value
                }

                onPress={() =>
                  setFitnessLevel(option.value)
                }

              />

            ))}

          </View>

          {/* ACTIVITY LEVEL */}

          <View style={styles.section}>

            <SectionHeader

              number="05"

              title="Daily activity"

              description="How active are you during a normal day?"

            />

            {ACTIVITY_LEVELS.map(option => (

              <ProfileOption

                key={option.value}

                title={option.title}

                description={option.description}

                selected={
                  activityLevel === option.value
                }

                onPress={() =>
                  setActivityLevel(option.value)
                }

              />

            ))}

          </View>

          {/* EQUIPMENT */}

          <View style={styles.section}>

            <SectionHeader

              number="06"

              title="Available equipment"

              description="Personalize exercises for your setup."

            />

            {EQUIPMENT_OPTIONS.map(option => (

              <ProfileOption

                key={option.value}

                title={option.title}

                description={option.description}

                icon={Dumbbell}

                selected={
                  equipment === option.value
                }

                onPress={() =>
                  setEquipment(option.value)
                }

              />

            ))}

          </View>

          {/* WORKOUT SCHEDULE */}

          <View style={styles.section}>

            <SectionHeader

              number="07"

              title="Training schedule"

              description="Build a routine that fits your lifestyle."

            />

            <Text style={styles.label}>
              Preferred workout days per week
            </Text>

            <View style={styles.row}>

              {WORKOUT_DAYS.map(day => (

                <Pressable

                  key={day}

                  accessibilityRole="radio"

                  accessibilityState={{
                    selected: workoutDays === day,
                  }}

                  onPress={() => {

                    setWorkoutDays(day);

                    void Haptics.selectionAsync()
                      .catch(() => {});

                  }}

                  style={[

                    styles.choiceButton,

                    workoutDays === day &&
                      styles.selectedChoice,

                  ]}

                >

                  <Text

                    style={[

                      styles.choiceText,

                      workoutDays === day &&
                        styles.selectedChoiceText,

                    ]}

                  >

                    {day}

                  </Text>

                </Pressable>

              ))}

            </View>

            <Text style={styles.label}>
              Preferred workout duration
            </Text>

            <View style={styles.row}>

              {WORKOUT_MINUTES.map(minutes => (

                <Pressable

                  key={minutes}

                  accessibilityRole="radio"

                  accessibilityState={{
                    selected:
                      workoutMinutes === minutes,
                  }}

                  onPress={() => {

                    setWorkoutMinutes(minutes);

                    void Haptics.selectionAsync()
                      .catch(() => {});

                  }}

                  style={[

                    styles.choiceButton,

                    workoutMinutes === minutes &&
                      styles.selectedChoice,

                  ]}

                >

                  <Text

                    style={[

                      styles.choiceText,

                      workoutMinutes === minutes &&
                        styles.selectedChoiceText,

                    ]}

                  >

                    {minutes}m

                  </Text>

                </Pressable>

              ))}

            </View>

            <Text style={styles.smallText}>

              Your workout engine may recommend
              fewer training days or a different
              duration based on your experience
              and recovery needs.

            </Text>

          </View>

          {/* CHANGE SUMMARY */}

          {hasUnsavedChanges && (

            <View style={styles.updateCard}>

              <RefreshCw
                size={25}
                color="#B6F43B"
              />

              <View style={styles.flex}>

                <Text style={styles.updateTitle}>
                  Adaptive fitness update
                </Text>

                <Text style={styles.subtitle}>

                  {changes.changedFields.length}
                  {' '}profile fields changed.

                </Text>

                {changes.workoutChanged && (

                  <Text style={styles.subtitle}>

                    Your weekly workout plan will
                    be regenerated after confirmation.

                  </Text>

                )}

                {changes.nutritionChanged && (

                  <Text style={styles.subtitle}>

                    Automatic nutrition recommendations
                    will be refreshed.

                  </Text>

                )}

              </View>

            </View>

          )}

          {/* VALIDATION ERRORS */}

          {errors.length > 0 && (

            <View style={styles.errorCard}>

              <AlertCircle
                size={24}
                color="#FF6262"
              />

              <View style={styles.flex}>

                {errors.map((error, index) => (

                  <Text

                    key={index}

                    style={styles.errorText}

                  >

                    • {error}

                  </Text>

                ))}

              </View>

            </View>

          )}

          {/* DATA SAFETY */}

          <View style={styles.privacyCard}>

            <ShieldCheck
              size={25}
              color="#69D9C3"
            />

            <View style={styles.flex}>

              <Text style={styles.privacyTitle}>
                Your progress stays with you.
              </Text>

              <Text style={styles.subtitle}>

                Updating your profile does not
                delete your earned XP, achievements,
                workout history or nutrition records.

              </Text>

            </View>

          </View>

        </ScrollView>

        {/* STICKY SAVE BUTTON */}

        <View style={styles.bottomBar}>

          <AppButton

            title={

              saving

                ? 'Saving changes...'

                : saved

                  ? 'Changes saved'

                  : 'Save changes'

            }

            loading={saving}

            disabled={
              saving || !hasUnsavedChanges
            }

            onPress={handleSave}

          />

          <Text style={styles.bottomNote}>

            {

              saved

                ? 'Your profile has been updated'

                : hasUnsavedChanges

                  ? 'You have unsaved changes'

                  : 'Your profile is up to date'

            }

          </Text>

        </View>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );
}

// ==============================
// STYLES
// ==============================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#343B34',
    gap: 14,
  },

  headerButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#B6F43B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.4,
  },

  headerTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 24,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 1.4,
  },

  content: {
    padding: 20,
    paddingBottom: 30,
    gap: 30,
  },

  heroCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#405332',
    alignItems: 'center',
    padding: 25,
    gap: 12,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#344B26',
    borderWidth: 2,
    borderColor: '#B6F43B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 34,
  },

  heroName: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
    textAlign: 'center',
  },

  section: {
    gap: 13,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 5,
  },

  sectionNumber: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 29,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 21,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 20,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  row: {
    flexDirection: 'row',
    gap: 8,
  },

  metricCard: {
    backgroundColor: '#232725',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 20,
    gap: 16,
  },

  metricBox: {
    flex: 1,
    gap: 9,
  },

  metricValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
  },

  warningText: {
    color: '#F3A85B',
  },

  divider: {
    height: 1,
    backgroundColor: '#343B34',
  },

  smallText: {
    color: '#8A948B',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 18,
  },

  choiceButton: {
    flex: 1,
    minHeight: 49,
    backgroundColor: '#232725',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedChoice: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  choiceText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  selectedChoiceText: {
    color: '#101211',
  },

  updateCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#26391D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 18,
    gap: 13,
  },

  updateTitle: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  privacyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#192925',
    borderRadius: 20,
    padding: 18,
    gap: 13,
  },

  privacyTitle: {
    color: '#69D9C3',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#332323',
    borderRadius: 18,
    padding: 17,
    gap: 12,
  },

  errorText: {
    color: '#FF9B9B',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 20,
  },

  bottomBar: {
    backgroundColor: '#101211',
    borderTopWidth: 1,
    borderTopColor: '#343B34',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 10,
  },

  bottomNote: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    textAlign: 'center',
  },

});
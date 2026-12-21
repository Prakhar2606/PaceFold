import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  Redirect,
  useFocusEffect,
  useRouter,
} from 'expo-router';

import {
  LinearGradient,
} from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import {
  Activity,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  Info,
  Medal,
  Ruler,
  Settings,
  ShieldCheck,
  Target,
  Trophy,
  UserRound,
  Utensils,
  Volume2,
  Weight,
  X,
  Zap,
} from 'lucide-react-native';

import type {
  LucideIcon,
} from 'lucide-react-native';

// ==============================
// STORES
// ==============================

import {
  useFitnessStore,
} from '@/store/useFitnessStore';

import {
  useWorkoutStore,
} from '@/store/useWorkoutStore';

import {
  useGamificationStore,
} from '@/store/useGamificationStore';

import {
  useHistoryStore,
} from '@/store/useHistoryStore';

import {
  useStreakStore,
} from '@/store/useStreakStore';

import {
  useNutritionStore,
} from '@/store/useNutritionStore';

import {
  useVoiceStore,
} from '@/store/useVoiceStore';

// ==============================
// ENGINES
// ==============================

import {
  GamificationEngine,
} from '@/engines/GamificationEngine';

import {
  AchievementEngine,
} from '@/engines/AchievementEngine';

// ==============================
// TYPES
// ==============================

import type {
  DietPreference,
  NutritionTargets,
} from '@/types/nutrition';

// ==============================
// COMPONENTS
// ==============================

import AppButton from '@/components/common/AppButton';

import LevelCard from '@/components/gamification/LevelCard';

import VoiceSettings from '@/components/workout/VoiceSettings';

// ==============================
// CONSTANTS
// ==============================

const COLORS = {

  background: '#101211',

  surface: '#191D1A',

  card: '#232725',

  primary: '#B6F43B',

  text: '#F5F7F5',

  secondary: '#A4AAA5',

  muted: '#8A948B',

  border: '#343B34',

  teal: '#69D9C3',

  orange: '#F3A85B',

  gold: '#FACC15',

  error: '#FF6262',
};

const DIET_OPTIONS: {
  value: DietPreference;
  label: string;
}[] = [

  {
    value: 'no-preference',
    label: 'No preference',
  },

  {
    value: 'vegetarian',
    label: 'Vegetarian',
  },

  {
    value: 'vegan',
    label: 'Vegan',
  },

  {
    value: 'eggetarian',
    label: 'Eggetarian',
  },

  {
    value: 'non-vegetarian',
    label: 'Non-vegetarian',
  },
];

// ==============================
// HELPERS
// ==============================

function formatValue(
  value: string | null | undefined
): string {

  if (!value) {

    return 'Not specified';
  }

  return value

    .replace(/-/g, ' ')

    .split(' ')

    .map(word =>

      word.charAt(0).toUpperCase() +
      word.slice(1)

    )

    .join(' ');
}

function feedback(): void {

  void Haptics.selectionAsync()
    .catch(() => {});
}

// ==============================
// PROFILE DETAIL
// ==============================

interface ProfileDetailProps {

  icon: LucideIcon;

  label: string;

  value: string;

  color?: string;
}

function ProfileDetail({

  icon: Icon,

  label,

  value,

  color = COLORS.primary,

}: ProfileDetailProps) {

  return (

    <View style={styles.detailRow}>

      <View style={styles.detailIcon}>

        <Icon
          size={21}
          color={color}
        />

      </View>

      <View style={styles.flex}>

        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text style={styles.detailValue}>
          {value}
        </Text>

      </View>

    </View>
  );
}

// ==============================
// SETTINGS ROW
// ==============================

interface SettingsRowProps {

  icon: LucideIcon;

  title: string;

  subtitle?: string;

  color?: string;

  onPress: () => void;
}

function SettingsRow({

  icon: Icon,

  title,

  subtitle,

  color = COLORS.primary,

  onPress,

}: SettingsRowProps) {

  return (

    <Pressable

      accessibilityRole="button"

      accessibilityLabel={title}

      onPress={() => {

        feedback();

        onPress();
      }}

      style={({ pressed }) => [

        styles.settingsRow,

        pressed && {
          opacity: 0.7,
        },
      ]}

    >

      <View style={styles.detailIcon}>

        <Icon
          size={22}
          color={color}
        />

      </View>

      <View style={styles.flex}>

        <Text style={styles.settingsTitle}>
          {title}
        </Text>

        {subtitle && (

          <Text style={styles.detailLabel}>
            {subtitle}
          </Text>

        )}

      </View>

      <ChevronRight
        size={20}
        color={COLORS.muted}
      />

    </Pressable>
  );
}

// ==============================
// PROFILE STAT
// ==============================

interface ProfileStatProps {

  icon: LucideIcon;

  value: string | number;

  label: string;

  color: string;

  onPress: () => void;
}

function ProfileStat({

  icon: Icon,

  value,

  label,

  color,

  onPress,

}: ProfileStatProps) {

  return (

    <Pressable

      style={styles.profileStat}

      accessibilityRole="button"

      accessibilityLabel={`${label}: ${value}`}

      onPress={() => {

        feedback();

        onPress();
      }}

    >

      <Icon
        size={25}
        color={color}
      />

      <Text style={styles.profileStatValue}>
        {value}
      </Text>

      <Text style={styles.profileStatLabel}>
        {label}
      </Text>

    </Pressable>
  );
}

// ==============================
// BODY METRIC
// ==============================

interface BodyMetricProps {

  label: string;

  value: string;

  unit?: string;

  color?: string;
}

function BodyMetric({

  label,

  value,

  unit,

  color = COLORS.text,

}: BodyMetricProps) {

  return (

    <View style={styles.bodyMetric}>

      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text

        style={[
          styles.bodyMetricValue,
          { color },
        ]}

      >

        {value}

        {unit && (

          <Text style={styles.metricUnit}>
            {' '}{unit}
          </Text>

        )}

      </Text>

    </View>
  );
}

// ==============================
// NUTRITION TARGET INPUT
// ==============================

interface TargetInputProps {

  label: string;

  value: string;

  unit: string;

  onChangeText: (value: string) => void;
}

function TargetInput({

  label,

  value,

  unit,

  onChangeText,

}: TargetInputProps) {

  return (

    <View style={styles.inputGroup}>

      <Text style={styles.inputLabel}>
        {label}
      </Text>

      <View style={styles.inputContainer}>

        <TextInput

          style={styles.input}

          value={value}

          onChangeText={onChangeText}

          keyboardType="decimal-pad"

          placeholder="0"

          placeholderTextColor={COLORS.muted}

          accessibilityLabel={label}

          maxLength={7}

        />

        <Text style={styles.metricUnit}>
          {unit}
        </Text>

      </View>

    </View>
  );
}

// ==============================
// NUTRITION SETTINGS MODAL
// ==============================

interface NutritionSettingsProps {

  visible: boolean;

  onClose: () => void;
}

function NutritionSettingsModal({

  visible,

  onClose,

}: NutritionSettingsProps) {

  const dietPreference =
    useNutritionStore(
      state => state.dietPreference
    );

  const targetMode =
    useNutritionStore(
      state => state.targetMode
    );

  const nutritionPlan =
    useNutritionStore(
      state => state.plan
    );

  const customTargets =
    useNutritionStore(
      state => state.customTargets
    );

  const setDietPreference =
    useNutritionStore(
      state => state.setDietPreference
    );

  const setCustomTargets =
    useNutritionStore(
      state => state.setCustomTargets
    );

  const useAutomaticTargets =
    useNutritionStore(
      state => state.useAutomaticTargets
    );

  const getEffectiveTargets =
    useNutritionStore(
      state => state.getEffectiveTargets
    );

  const [diet, setDiet] =
    useState<DietPreference>(dietPreference);

  const [mode, setMode] =
    useState<'automatic' | 'custom'>(
      targetMode
    );

  const [calories, setCalories] =
    useState('');

  const [protein, setProtein] =
    useState('');

  const [carbohydrates, setCarbohydrates] =
    useState('');

  const [fat, setFat] =
    useState('');

  const [waterMl, setWaterMl] =
    useState('');

  const [error, setError] =
    useState<string | null>(null);

  // Load saved values when modal opens.

  useEffect(() => {

    if (!visible) {

      return;
    }

    setDiet(dietPreference);

    setMode(targetMode);

    setError(null);

    const targets = getEffectiveTargets();

    setCalories(
      targets ? String(targets.calories) : ''
    );

    setProtein(
      targets ? String(targets.protein) : ''
    );

    setCarbohydrates(
      targets ? String(targets.carbohydrates) : ''
    );

    setFat(
      targets ? String(targets.fat) : ''
    );

    setWaterMl(
      targets ? String(targets.waterMl) : ''
    );

  }, [
    visible,
    dietPreference,
    targetMode,
    nutritionPlan,
    customTargets,
    getEffectiveTargets,
  ]);

  // ==============================
  // SAVE NUTRITION SETTINGS
  // ==============================

  const handleSave = () => {

    setError(null);

    if (mode === 'custom') {

      const fields = [

        calories,

        protein,

        carbohydrates,

        fat,

        waterMl,
      ];

      if (
        fields.some(
          value => value.trim() === ''
        )
      ) {

        setError(
          'Please enter all nutrition targets.'
        );

        return;
      }

      const targets: NutritionTargets = {

        calories: Number(calories),

        protein: Number(protein),

        carbohydrates: Number(carbohydrates),

        fat: Number(fat),

        waterMl: Number(waterMl),
      };

      if (

        Object.values(targets).some(

          value =>
            !Number.isFinite(value) ||
            value < 0

        )

      ) {

        setError(
          'Please enter valid nutrition targets.'
        );

        return;
      }

      if (
        targets.calories <= 0 ||
        targets.waterMl <= 0
      ) {

        setError(
          'Calories and water targets must be greater than zero.'
        );

        return;
      }

      const result =
        setCustomTargets(targets);

      if (!result.success) {

        setError(result.message);

        return;
      }

    } else {

      useAutomaticTargets();
    }

    setDietPreference(diet);

    void Haptics.notificationAsync(

      Haptics.NotificationFeedbackType.Success

    ).catch(() => {});

    onClose();
  };

  return (

    <Modal

      visible={visible}

      animationType="slide"

      presentationStyle="fullScreen"

      onRequestClose={onClose}

    >

      <SafeAreaView style={styles.container}>

        <View style={styles.modalHeader}>

          <View style={styles.flex}>

            <Text style={styles.eyebrow}>
              PERSONALIZATION
            </Text>

            <Text style={styles.modalTitle}>
              Nutrition settings
            </Text>

          </View>

          <Pressable

            onPress={onClose}

            accessibilityRole="button"

            accessibilityLabel="Close nutrition settings"

            style={styles.closeButton}

          >

            <X
              size={24}
              color={COLORS.text}
            />

          </Pressable>

        </View>

        <ScrollView

          contentContainerStyle={styles.content}

          showsVerticalScrollIndicator={false}

          keyboardShouldPersistTaps="handled"

        >

          <Text style={styles.sectionTitle}>
            Diet preference
          </Text>

          <View style={styles.section}>

            {DIET_OPTIONS.map(option => (

              <Pressable

                key={option.value}

                accessibilityRole="radio"

                accessibilityState={{

                  selected: diet === option.value,
                }}

                onPress={() => {

                  feedback();

                  setDiet(option.value);
                }}

                style={[

                  styles.optionCard,

                  diet === option.value &&
                    styles.selectedOption,
                ]}

              >

                <Text style={styles.settingsTitle}>
                  {option.label}
                </Text>

                {diet === option.value && (

                  <Check
                    size={21}
                    color={COLORS.primary}
                  />

                )}

              </Pressable>

            ))}

          </View>

          <Text style={styles.sectionTitle}>
            Nutrition target mode
          </Text>

          <View style={styles.statsRow}>

            <Pressable

              onPress={() => setMode('automatic')}

              accessibilityRole="radio"

              accessibilityState={{

                selected: mode === 'automatic',
              }}

              style={[

                styles.modeButton,

                mode === 'automatic' &&
                  styles.selectedOption,
              ]}

            >

              <Zap
                size={23}
                color={COLORS.primary}
              />

              <Text style={styles.settingsTitle}>
                Automatic
              </Text>

              <Text style={styles.detailLabel}>
                Personalized targets
              </Text>

            </Pressable>

            <Pressable

              onPress={() => setMode('custom')}

              accessibilityRole="radio"

              accessibilityState={{

                selected: mode === 'custom',
              }}

              style={[

                styles.modeButton,

                mode === 'custom' &&
                  styles.selectedOption,
              ]}

            >

              <Settings
                size={23}
                color={COLORS.teal}
              />

              <Text style={styles.settingsTitle}>
                Custom
              </Text>

              <Text style={styles.detailLabel}>
                Set your own targets
              </Text>

            </Pressable>

          </View>

          {mode === 'automatic' ? (

            <View style={styles.detailsCard}>

              <ProfileDetail

                icon={Flame}

                label="Recommended calories"

                value={

                  nutritionPlan

                    ? `${nutritionPlan.targets.calories} kcal`

                    : 'Not calculated yet'

                }

              />

              <View style={styles.divider} />

              <ProfileDetail

                icon={Target}

                label="Recommended protein"

                value={

                  nutritionPlan

                    ? `${nutritionPlan.targets.protein} g`

                    : 'Not calculated yet'

                }

              />

            </View>

          ) : (

            <View style={styles.customTargetsCard}>

              <TargetInput

                label="Daily calories"

                value={calories}

                unit="kcal"

                onChangeText={setCalories}

              />

              <TargetInput

                label="Daily protein"

                value={protein}

                unit="g"

                onChangeText={setProtein}

              />

              <TargetInput

                label="Daily carbohydrates"

                value={carbohydrates}

                unit="g"

                onChangeText={setCarbohydrates}

              />

              <TargetInput

                label="Daily fat"

                value={fat}

                unit="g"

                onChangeText={setFat}

              />

              <TargetInput

                label="Nutrition water recommendation"

                value={waterMl}

                unit="ml"

                onChangeText={setWaterMl}

              />

              <Text style={styles.smallText}>

                The hydration tracker has its own
                daily goal. You can change that
                separately from the Food tab.

              </Text>

            </View>

          )}

          {nutritionPlan?.warnings.map(

            (warning, index) => (

              <View

                key={`${index}-${warning}`}

                style={styles.warningCard}

              >

                <Text style={styles.warningText}>
                  {warning}
                </Text>

              </View>

            )

          )}

          {error && (

            <View style={styles.warningCard}>

              <Text style={styles.warningText}>
                {error}
              </Text>

            </View>

          )}

          <AppButton

            title="Save nutrition settings"

            onPress={handleSave}

          />

          <AppButton

            title="Cancel"

            variant="secondary"

            showArrow={false}

            onPress={onClose}

          />

        </ScrollView>

      </SafeAreaView>

    </Modal>
  );
}

// ==============================
// MAIN PROFILE SCREEN
// ==============================

export default function ProfileScreen() {

  const router = useRouter();

  // ==============================
  // FITNESS STORE
  // ==============================

  const profile =
    useFitnessStore(
      state => state.profile
    );

  const plan =
    useFitnessStore(
      state => state.plan
    );

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const resetProfile =
    useFitnessStore(
      state => state.resetProfile
    );

  // ==============================
  // WORKOUT STORE
  // ==============================

  const weeklyPlan =
    useWorkoutStore(
      state => state.weeklyPlan
    );

  const resetWorkoutPlan =
    useWorkoutStore(
      state => state.resetWorkoutPlan
    );

  // ==============================
  // GAMIFICATION STORE
  // ==============================

  const transactions =
    useGamificationStore(
      state => state.transactions
    );

  // ==============================
  // HISTORY STORE
  // ==============================

  const records =
    useHistoryStore(
      state => state.records
    );

  const analytics =
    useHistoryStore(
      state => state.analytics
    );

  const historyInitialized =
    useHistoryStore(
      state => state.initialized
    );

  const loadHistory =
    useHistoryStore(
      state => state.loadHistory
    );

  // ==============================
  // STREAK STORE
  // ==============================

  const streak =
    useStreakStore(
      state => state.streak
    );

  const streakInitialized =
    useStreakStore(
      state => state.initialized
    );

  // ==============================
  // NUTRITION STORE
  // ==============================

  const nutritionPlan =
    useNutritionStore(
      state => state.plan
    );

  const ensureNutritionPlan =
    useNutritionStore(
      state => state.ensurePlan
    );

  const dietPreference =
    useNutritionStore(
      state => state.dietPreference
    );

  const targetMode =
    useNutritionStore(
      state => state.targetMode
    );

  const customTargets =
    useNutritionStore(
      state => state.customTargets
    );

  // ==============================
  // VOICE STORE
  // ==============================

  const voiceSettings =
    useVoiceStore(
      state => state.settings
    );

  // ==============================
  // LOCAL STATE
  // ==============================

  const [showVoiceSettings, setShowVoiceSettings] =
    useState(false);

  const [showNutritionSettings, setShowNutritionSettings] =
    useState(false);

  const [hydrated, setHydrated] =
    useState(false);

  // ==============================
  // STORE HYDRATION
  // ==============================

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(

        useFitnessStore.persist.hasHydrated() &&

        useWorkoutStore.persist.hasHydrated() &&

        useGamificationStore.persist.hasHydrated() &&

        useNutritionStore.persist.hasHydrated() &&

        useVoiceStore.persist.hasHydrated()

      );
    };

    const subscriptions = [

      useFitnessStore.persist
        .onFinishHydration(checkHydration),

      useWorkoutStore.persist
        .onFinishHydration(checkHydration),

      useGamificationStore.persist
        .onFinishHydration(checkHydration),

      useNutritionStore.persist
        .onFinishHydration(checkHydration),

      useVoiceStore.persist
        .onFinishHydration(checkHydration),
    ];

    checkHydration();

    return () => {

      subscriptions.forEach(

        unsubscribe => unsubscribe()

      );
    };

  }, []);

  // ==============================
  // ENSURE NUTRITION PLAN
  // ==============================

  useEffect(() => {

    if (
      hydrated &&
      onboardingCompleted
    ) {

      ensureNutritionPlan(profile);
    }

  }, [

    hydrated,

    onboardingCompleted,

    profile,

    ensureNutritionPlan,
  ]);

  // ==============================
  // LOAD WORKOUT HISTORY
  // ==============================

  useFocusEffect(

    useCallback(() => {

      if (
        hydrated &&
        onboardingCompleted
      ) {

        void loadHistory()
          .catch(() => {});
      }

    }, [

      hydrated,

      onboardingCompleted,

      loadHistory,
    ])

  );

  // ==============================
  // GAMIFICATION ANALYTICS
  // ==============================

  const levelProgress = useMemo(() => {

    return new GamificationEngine(

      transactions

    ).getLevelProgress();

  }, [transactions]);

  // ==============================
  // ACHIEVEMENT ANALYTICS
  // ==============================

  const achievementStats = useMemo(() => {

    const engine = new AchievementEngine(

      records,

      transactions

    );

    const progress = engine.getProgress();

    return {

      unlocked: progress.filter(

        item => item.unlocked

      ).length,

      total: progress.length,
    };

  }, [records, transactions]);

  // ==============================
  // EFFECTIVE NUTRITION TARGETS
  // ==============================

  const nutritionTargets =

    targetMode === 'custom' &&
    customTargets

      ? customTargets

      : nutritionPlan?.targets;

  // ==============================
  // NAVIGATION
  // ==============================

  const openRewards = () => {

    router.navigate('./rewards-tab');
  };

  const openLevels = () => {

    router.push('/rewards');
  };

  const openAchievements = () => {

    router.push('/achievements');
  };

  const openStreaks = () => {

    router.push('/streaks');
  };

  const openMissions = () => {

    router.push('/missions');
  };

  const openProgress = () => {

    router.navigate('./progress');
  };

  const openTraining = () => {

    router.navigate('./train');
  };

  const openFood = () => {

    router.navigate('./food');
  };

  // ==============================
  // PRIVACY INFORMATION
  // ==============================

  const openPrivacy = () => {

    Alert.alert(

      'Your data, your control',

      'PaceFold currently stores your fitness profile, workout history, nutrition diary, hydration records and rewards locally on this device.\n\nCloud synchronization and account-based data management are not available in this version.'

    );
  };

  const openAbout = () => {

    Alert.alert(

      'About PaceFold',

      'PaceFold — Your fitness. On autopilot.\n\nA personalized fitness companion for training, nutrition, hydration and healthy habits.\n\nFitness and nutrition recommendations are general estimates, not medical advice.'

    );
  };

  // ==============================
  // DEVELOPMENT RESET
  // ==============================

  const handleReset = () => {

    Alert.alert(

      'Reset onboarding?',

      'Your fitness profile and saved weekly workout plan will be removed. Workout history, nutrition records, hydration records and earned XP will remain on this device.',

      [

        {
          text: 'Cancel',
          style: 'cancel',
        },

        {

          text: 'Reset onboarding',

          style: 'destructive',

          onPress: () => {

            resetWorkoutPlan();

            resetProfile();

            router.replace('/');
          },
        },
      ]

    );
  };

  // ==============================
  // LOADING AND ROUTE GUARD
  // ==============================

  if (!hydrated) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator

          size="large"

          color={COLORS.primary}

        />

        <Text style={styles.smallText}>
          Preparing your profile...
        </Text>

      </View>
    );
  }

  if (!onboardingCompleted) {

    return <Redirect href="/" />;
  }

  // ==============================
  // PROFILE DATA
  // ==============================

  const displayName =

    profile.name.trim() || 'Champion';

  const initials = displayName

    .split(/\s+/)

    .slice(0, 2)

    .map(word =>

      word.charAt(0).toUpperCase()

    )

    .join('');

  const planName =

    weeklyPlan?.name ||

    plan?.planName ||

    'Fitness Foundation';

  const bmi =

    profile.height > 0 &&
    profile.weight > 0

      ? profile.weight /
        Math.pow(profile.height / 100, 2)

      : null;

  const weightDifference =

    profile.targetWeight > 0 &&
    profile.weight > 0

      ? Math.round(

          (profile.targetWeight -
            profile.weight) * 10

        ) / 10

      : null;

  // ==============================
  // MAIN UI
  // ==============================

  return (

    <SafeAreaView

      style={styles.container}

      edges={['top', 'left', 'right']}

    >

      <ScrollView

        showsVerticalScrollIndicator={false}

        contentContainerStyle={styles.content}

      >

        {/* HEADER */}

        <Animated.View

          entering={FadeInDown.duration(400)}

          style={styles.header}

        >

          <View>

            <Text style={styles.brand}>

              pace

              <Text style={styles.accent}>
                fold.
              </Text>

            </Text>

            <Text style={styles.brandTagline}>
              FITNESS ON AUTOPILOT
            </Text>

          </View>

          <Pressable

            style={styles.headerButton}

            onPress={openRewards}

            accessibilityRole="button"

            accessibilityLabel="Open Rewards Hub"

          >

            <Trophy
              size={23}
              color={COLORS.primary}
            />

          </Pressable>

        </Animated.View>

        {/* PAGE HEADING */}

        <View style={styles.section}>

          <Text style={styles.eyebrow}>
            YOUR FITNESS IDENTITY
          </Text>

          <Text style={styles.heading}>
            Your profile.
          </Text>

          <Text style={styles.smallText}>
            Your goals. Your journey. Your evolution.
          </Text>

        </View>

        {/* PROFILE HERO */}

        <Animated.View

          entering={
            FadeInDown.delay(80).duration(400)
          }

        >

          <LinearGradient

            colors={[

              '#304320',

              '#232D20',

              '#191D1A',
            ]}

            style={styles.profileCard}

          >

            <View style={styles.avatarWrapper}>

              <View style={styles.avatar}>

                <Text style={styles.avatarText}>
                  {initials}
                </Text>

              </View>

              <View style={styles.levelBadge}>

                <Text style={styles.levelBadgeText}>

                  LV {levelProgress.level}

                </Text>

              </View>

            </View>

            <Text style={styles.name}>
              {displayName}
            </Text>

            <Text style={styles.rank}>

              {levelProgress.rank}

            </Text>

            <Text style={styles.planName}>
              {planName}
            </Text>

            <View style={styles.memberBadge}>

              <Crown
                size={14}
                color={COLORS.primary}
              />

              <Text style={styles.memberText}>
                FREE MEMBER
              </Text>

            </View>

          </LinearGradient>

        </Animated.View>
        {/* EDIT PROFILE BUTTON */}

<AppButton

  title="Edit profile"

  variant="secondary"

  onPress={() =>

    router.push('/edit-profile')

  }

/>

        {/* LEVEL AND XP */}

        <Animated.View

          entering={
            FadeInDown.delay(120).duration(400)
          }

        >

          <LevelCard onPress={openLevels} />

        </Animated.View>

        {/* PROFILE STATISTICS */}

        <Animated.View

          entering={
            FadeInDown.delay(160).duration(400)
          }

          style={styles.statsRow}

        >

          <ProfileStat

            icon={Flame}

            value={

              streakInitialized

                ? streak.currentStreak

                : '--'

            }

            label="Day streak"

            color={COLORS.orange}

            onPress={openStreaks}

          />

          <ProfileStat

            icon={Trophy}

            value={

              historyInitialized

                ? achievementStats.unlocked

                : '--'

            }

            label="Achievements"

            color={COLORS.gold}

            onPress={openAchievements}

          />

          <ProfileStat

            icon={Dumbbell}

            value={

              historyInitialized

                ? analytics.totalWorkouts

                : '--'

            }

            label="Workouts"

            color={COLORS.teal}

            onPress={openProgress}

          />

        </Animated.View>

        {/* BODY AND FITNESS GOALS */}

        <Animated.View

          entering={
            FadeInDown.delay(200).duration(400)
          }

          style={styles.section}

        >

          <Text style={styles.sectionTitle}>
            Body & fitness goals
          </Text>

          <View style={styles.bodyCard}>

            <View style={styles.statsRow}>

              <BodyMetric

                label="Current weight"

                value={

                  profile.weight

                    ? String(profile.weight)

                    : '--'

                }

                unit="kg"

              />

              <BodyMetric

                label="Target weight"

                value={

                  profile.targetWeight

                    ? String(profile.targetWeight)

                    : '--'

                }

                unit="kg"

                color={COLORS.primary}

              />

            </View>

            <View style={styles.divider} />

            <View style={styles.statsRow}>

              <BodyMetric

                label="Height"

                value={

                  profile.height

                    ? String(profile.height)

                    : '--'

                }

                unit="cm"

              />

              <BodyMetric

                label="BMI"

                value={

                  bmi !== null

                    ? bmi.toFixed(1)

                    : '--'

                }

              />

            </View>

            <View style={styles.divider} />

            <View style={styles.goalRow}>

              <View style={styles.detailIcon}>

                <Target
                  size={24}
                  color={COLORS.primary}
                />

              </View>

              <View style={styles.flex}>

                <Text style={styles.detailLabel}>
                  Your fitness objective
                </Text>

                <Text style={styles.detailValue}>
                  {formatValue(profile.goal)}
                </Text>

              </View>

            </View>

            {weightDifference !== null && (

              <Text style={styles.smallText}>

                {weightDifference === 0

                  ? 'Your recorded weight matches your target.'

                  : `Target difference: ${Math.abs(
                      weightDifference
                    )} kg ${
                      weightDifference < 0
                        ? 'to lose'
                        : 'to gain'
                    }.`}

              </Text>

            )}

            <Text style={styles.smallText}>

              BMI is a general screening estimate,
              not a measure of body composition.

            </Text>

          </View>

        </Animated.View>

        {/* PACEFOLD PRO */}

        <LinearGradient

          colors={[

            '#304320',

            '#26391D',

            '#191D1A',
          ]}

          style={styles.proCard}

        >

          <View style={styles.row}>

            <View style={styles.proIcon}>

              <Crown
                size={30}
                color={COLORS.primary}
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.proTitle}>
                PaceFold Pro
              </Text>

              <Text style={styles.smallText}>
                Your next level of fitness.
              </Text>

            </View>

          </View>

          <View style={styles.divider} />

          <Text style={styles.proFeature}>
            • AI-powered exercise tracking
          </Text>

          <Text style={styles.proFeature}>
            • Intelligent fitness automation
          </Text>

          <Text style={styles.proFeature}>
            • Advanced performance insights
          </Text>

          <View style={styles.comingSoon}>

            <Text style={styles.comingSoonText}>
              COMING SOON
            </Text>

          </View>

        </LinearGradient>

        {/* PERSONAL INFORMATION */}

        <Animated.View

          entering={
            FadeInDown.delay(240).duration(400)
          }

          style={styles.section}

        >

          <Text style={styles.sectionTitle}>
            Personal information
          </Text>

          <View style={styles.detailsCard}>

            <ProfileDetail

              icon={UserRound}

              label="Full name"

              value={displayName}

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={CalendarDays}

              label="Age"

              value={

                profile.age

                  ? `${profile.age} years`

                  : 'Not specified'

              }

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={UserRound}

              label="Gender"

              value={formatValue(profile.gender)}

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Ruler}

              label="Height"

              value={

                profile.height

                  ? `${profile.height} cm`

                  : 'Not specified'

              }

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Weight}

              label="Current weight"

              value={

                profile.weight

                  ? `${profile.weight} kg`

                  : 'Not specified'

              }

            />

          </View>

        </Animated.View>

        {/* FITNESS PREFERENCES */}

        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Fitness preferences
          </Text>

          <View style={styles.detailsCard}>

            <ProfileDetail

              icon={Target}

              label="Fitness goal"

              value={formatValue(profile.goal)}

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Activity}

              label="Experience level"

              value={

                formatValue(profile.fitnessLevel)

              }

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Activity}

              label="Activity level"

              value={

                formatValue(profile.activityLevel)

              }

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Dumbbell}

              label="Available equipment"

              value={formatValue(profile.equipment)}

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={CalendarDays}

              label="Preferred workout days"

              value={`${profile.workoutDays} days / week`}

            />

            <View style={styles.divider} />

            <ProfileDetail

              icon={Clock}

              label="Preferred workout duration"

              value={`${profile.workoutMinutes} minutes`}

            />

          </View>

        </View>

        {/* PERSONALIZED TRAINING PLAN */}

        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Your training plan
          </Text>

          <LinearGradient

            colors={[

              '#293820',

              '#222F1A',

              '#191D1A',
            ]}

            style={styles.planCard}

          >

            <Text style={styles.eyebrow}>
              PERSONALIZED TRAINING
            </Text>

            <Text style={styles.trainingName}>
              {planName}
            </Text>

            <View style={styles.statsRow}>

              <View style={styles.statBox}>

                <Text style={styles.statValue}>

                  {weeklyPlan?.totalWorkoutDays ?? '--'}

                </Text>

                <Text style={styles.statLabel}>
                  Scheduled days
                </Text>

              </View>

              <View style={styles.statBox}>

                <Text style={styles.statValue}>

                  {weeklyPlan?.totalMinutes ?? '--'}

                </Text>

                <Text style={styles.statLabel}>
                  Weekly minutes
                </Text>

              </View>

            </View>

            <AppButton

              title="View training plan"

              onPress={openTraining}

            />

          </LinearGradient>

        </View>

        {/* NUTRITION OVERVIEW */}

        <View style={styles.section}>

          <View style={styles.header}>

            <Text style={styles.sectionTitle}>
              Nutrition preferences
            </Text>

            <Pressable

              accessibilityRole="button"

              onPress={() =>

                setShowNutritionSettings(true)

              }

            >

              <Text style={styles.link}>
                Edit
              </Text>

            </Pressable>

          </View>

          <View style={styles.detailsCard}>

            <SettingsRow

              icon={Utensils}

              title={formatValue(dietPreference)}

              subtitle={`${formatValue(targetMode)} nutrition targets`}

              onPress={() =>

                setShowNutritionSettings(true)

              }

            />

            <View style={styles.divider} />

            <View style={styles.nutritionStats}>

              <BodyMetric

                label="Daily calories"

                value={

                  nutritionTargets

                    ? String(nutritionTargets.calories)

                    : '--'

                }

                unit="kcal"

                color={COLORS.orange}

              />

              <BodyMetric

                label="Daily protein"

                value={

                  nutritionTargets

                    ? String(nutritionTargets.protein)

                    : '--'

                }

                unit="g"

                color={COLORS.primary}

              />

            </View>

            <View style={styles.divider} />

            <SettingsRow

              icon={Activity}

              title="Open food diary"

              subtitle="Meals, macros and hydration"

              onPress={openFood}

            />

          </View>

        </View>

        {/* APP PERSONALIZATION */}

        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            App personalization
          </Text>

          <View style={styles.detailsCard}>

            <SettingsRow

              icon={Volume2}

              title="Voice coach"

              subtitle={

                voiceSettings.enabled

                  ? `Enabled · ${
                      voiceSettings.language === 'hi-IN'
                        ? 'Hindi'
                        : 'English'
                    }`

                  : 'Disabled'

              }

              onPress={() =>

                setShowVoiceSettings(true)

              }

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Utensils}

              title="Nutrition settings"

              subtitle="Diet and daily targets"

              onPress={() =>

                setShowNutritionSettings(true)

              }

            />

          </View>

        </View>

        {/* REWARDS AND PROGRESS */}

        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Rewards & progress
          </Text>

          <View style={styles.detailsCard}>

            <SettingsRow

              icon={Trophy}

              title="Rewards Hub"

              subtitle="Your complete fitness rewards"

              color={COLORS.gold}

              onPress={openRewards}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Zap}

              title="XP and levels"

              subtitle={`${levelProgress.totalXP.toLocaleString(
                'en-IN'
              )} lifetime XP`}

              onPress={openLevels}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Medal}

              title="Achievements"

              subtitle={

                historyInitialized

                  ? `${achievementStats.unlocked} of ${achievementStats.total} unlocked`

                  : 'View achievement collection'

              }

              color={COLORS.gold}

              onPress={openAchievements}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Flame}

              title="Streak calendar"

              subtitle={

                streakInitialized

                  ? `${streak.currentStreak} day lifestyle streak`

                  : 'View your consistency'

              }

              color={COLORS.orange}

              onPress={openStreaks}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Target}

              title="Missions and challenges"

              subtitle="Daily and weekly objectives"

              onPress={openMissions}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Activity}

              title="Workout analytics"

              subtitle="Performance and training history"

              color={COLORS.teal}

              onPress={openProgress}

            />

          </View>

        </View>

        {/* PRIVACY AND INFORMATION */}

        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Privacy & information
          </Text>

          <View style={styles.detailsCard}>

            <SettingsRow

              icon={ShieldCheck}

              title="Privacy and data"

              subtitle="Your data, your control"

              color={COLORS.teal}

              onPress={openPrivacy}

            />

            <View style={styles.divider} />

            <SettingsRow

              icon={Info}

              title="About PaceFold"

              subtitle="Your fitness companion"

              onPress={openAbout}

            />

          </View>

        </View>

        {/* DEVELOPMENT OPTIONS */}

        {__DEV__ && (

          <View style={styles.developerSection}>

            <Text style={styles.developerTitle}>
              DEVELOPMENT OPTIONS
            </Text>

            <AppButton

              title="Reset onboarding (Dev)"

              variant="secondary"

              showArrow={false}

              onPress={handleReset}

            />

            <Text style={styles.smallText}>

              Resets your fitness profile and
              weekly workout plan only.
              Existing activity records and
              earned rewards remain saved.

            </Text>

          </View>

        )}

        {/* FOOTER */}

        <View style={styles.footer}>

          <Text style={styles.footerBrand}>

            pace

            <Text style={styles.accent}>
              fold.
            </Text>

          </Text>

          <Text style={styles.footerText}>
            YOUR FITNESS. ON AUTOPILOT.
          </Text>

          <Text style={styles.smallText}>
            Development preview
          </Text>

        </View>

      </ScrollView>

      {/* VOICE SETTINGS */}

      <VoiceSettings

        visible={showVoiceSettings}

        onClose={() =>

          setShowVoiceSettings(false)

        }

      />

      {/* NUTRITION SETTINGS */}

      <NutritionSettingsModal

        visible={showNutritionSettings}

        onClose={() =>

          setShowNutritionSettings(false)

        }

      />

    </SafeAreaView>
  );
}

// ==============================
// STYLES
// ==============================

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: COLORS.background,
  },

  loading: {

    flex: 1,

    backgroundColor: COLORS.background,

    alignItems: 'center',

    justifyContent: 'center',

    gap: 15,
  },

  content: {

    paddingHorizontal: 20,

    paddingTop: 15,

    paddingBottom: 35,

    gap: 24,
  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: 10,
  },

  brand: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 30,

    letterSpacing: -1.5,
  },

  accent: {

    color: COLORS.primary,
  },

  brandTagline: {

    color: COLORS.muted,

    fontFamily: 'Inter_500Medium',

    fontSize: 7,

    letterSpacing: 1.4,
  },

  headerButton: {

    width: 45,

    height: 45,

    borderRadius: 15,

    backgroundColor: '#293820',

    borderWidth: 1,

    borderColor: '#405332',

    alignItems: 'center',

    justifyContent: 'center',
  },

  eyebrow: {

    color: COLORS.primary,

    fontFamily: 'Inter_700Bold',

    fontSize: 10,

    letterSpacing: 1.5,
  },

  heading: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 36,

    letterSpacing: -1,
  },

  section: {

    gap: 13,
  },

  sectionTitle: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 20,
  },

  smallText: {

    color: COLORS.secondary,

    fontFamily: 'Inter_400Regular',

    fontSize: 12,

    lineHeight: 20,
  },

  flex: {

    flex: 1,

    gap: 5,
  },

  row: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 13,
  },

  profileCard: {

    borderRadius: 30,

    borderWidth: 1,

    borderColor: '#405332',

    alignItems: 'center',

    padding: 28,

    gap: 12,
  },

  avatarWrapper: {

    position: 'relative',

    marginBottom: 12,
  },

  avatar: {

    width: 105,

    height: 105,

    borderRadius: 53,

    backgroundColor: '#344B26',

    borderWidth: 2,

    borderColor: COLORS.primary,

    alignItems: 'center',

    justifyContent: 'center',
  },

  avatarText: {

    color: COLORS.primary,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 37,
  },

  levelBadge: {

    position: 'absolute',

    bottom: -7,

    alignSelf: 'center',

    backgroundColor: COLORS.primary,

    paddingHorizontal: 13,

    paddingVertical: 5,

    borderRadius: 10,
  },

  levelBadgeText: {

    color: COLORS.background,

    fontFamily: 'Inter_700Bold',

    fontSize: 10,
  },

  name: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 27,

    textAlign: 'center',
  },

  rank: {

    color: COLORS.primary,

    fontFamily: 'Inter_700Bold',

    fontSize: 15,
  },

  planName: {

    color: COLORS.secondary,

    fontFamily: 'Inter_500Medium',

    fontSize: 12,

    textAlign: 'center',
  },

  memberBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 7,

    backgroundColor: '#344B26',

    borderRadius: 30,

    paddingHorizontal: 15,

    paddingVertical: 9,
  },

  memberText: {

    color: COLORS.primary,

    fontFamily: 'Inter_700Bold',

    fontSize: 10,

    letterSpacing: 1,
  },

  statsRow: {

    flexDirection: 'row',

    gap: 10,
  },

  profileStat: {

    flex: 1,

    backgroundColor: COLORS.card,

    borderWidth: 1,

    borderColor: COLORS.border,

    borderRadius: 20,

    paddingVertical: 18,

    paddingHorizontal: 5,

    alignItems: 'center',

    gap: 10,
  },

  profileStatValue: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 28,
  },

  profileStatLabel: {

    color: COLORS.secondary,

    fontFamily: 'Inter_500Medium',

    fontSize: 10,

    textAlign: 'center',
  },

  bodyCard: {

    backgroundColor: COLORS.card,

    borderRadius: 24,

    borderWidth: 1,

    borderColor: COLORS.border,

    padding: 20,

    gap: 18,
  },

  bodyMetric: {

    flex: 1,

    gap: 8,
  },

  bodyMetricValue: {

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 28,
  },

  metricUnit: {

    color: COLORS.secondary,

    fontFamily: 'Inter_500Medium',

    fontSize: 12,
  },

  goalRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 13,
  },

  detailsCard: {

    backgroundColor: COLORS.card,

    borderRadius: 22,

    borderWidth: 1,

    borderColor: COLORS.border,

    paddingHorizontal: 16,
  },

  detailRow: {

    flexDirection: 'row',

    alignItems: 'center',

    paddingVertical: 16,

    gap: 13,
  },

  detailIcon: {

    width: 44,

    height: 44,

    borderRadius: 14,

    backgroundColor: '#303B2A',

    alignItems: 'center',

    justifyContent: 'center',
  },

  detailLabel: {

    color: COLORS.secondary,

    fontFamily: 'Inter_400Regular',

    fontSize: 11,

    lineHeight: 17,
  },

  detailValue: {

    color: COLORS.text,

    fontFamily: 'Inter_600SemiBold',

    fontSize: 15,
  },

  divider: {

    height: 1,

    backgroundColor: COLORS.border,
  },

  settingsRow: {

    flexDirection: 'row',

    alignItems: 'center',

    paddingVertical: 16,

    gap: 12,
  },

  settingsTitle: {

    color: COLORS.text,

    fontFamily: 'Inter_600SemiBold',

    fontSize: 13,
  },

  proCard: {

    borderRadius: 25,

    borderWidth: 1,

    borderColor: '#405332',

    padding: 20,

    gap: 15,
  },

  proIcon: {

    width: 60,

    height: 60,

    borderRadius: 20,

    backgroundColor: '#344B26',

    alignItems: 'center',

    justifyContent: 'center',
  },

  proTitle: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 24,
  },

  proFeature: {

    color: COLORS.secondary,

    fontFamily: 'Inter_500Medium',

    fontSize: 12,

    lineHeight: 20,
  },

  comingSoon: {

    alignItems: 'center',

    backgroundColor: '#344B26',

    padding: 15,

    borderRadius: 15,
  },

  comingSoonText: {

    color: COLORS.primary,

    fontFamily: 'Inter_700Bold',

    fontSize: 11,

    letterSpacing: 1.5,
  },

  planCard: {

    borderRadius: 24,

    borderWidth: 1,

    borderColor: '#405332',

    padding: 20,

    gap: 17,
  },

  trainingName: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 27,
  },

  statBox: {

    flex: 1,

    backgroundColor: '#293820',

    borderRadius: 16,

    padding: 15,

    alignItems: 'center',

    gap: 7,
  },

  statValue: {

    color: COLORS.primary,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 29,
  },

  statLabel: {

    color: COLORS.secondary,

    fontFamily: 'Inter_400Regular',

    fontSize: 11,

    textAlign: 'center',
  },

  nutritionStats: {

    flexDirection: 'row',

    gap: 15,

    paddingVertical: 20,
  },

  link: {

    color: COLORS.primary,

    fontFamily: 'Inter_700Bold',

    fontSize: 12,
  },

  developerSection: {

    gap: 13,

    backgroundColor: COLORS.card,

    padding: 18,

    borderRadius: 20,
  },

  developerTitle: {

    color: COLORS.orange,

    fontFamily: 'Inter_700Bold',

    fontSize: 10,

    letterSpacing: 1.2,
  },

  footer: {

    alignItems: 'center',

    gap: 8,

    paddingVertical: 12,
  },

  footerBrand: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 25,
  },

  footerText: {

    color: COLORS.muted,

    fontFamily: 'Inter_500Medium',

    fontSize: 9,

    letterSpacing: 1.8,
  },

  // ==============================
  // MODAL STYLES
  // ==============================

  modalHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 20,

    paddingVertical: 15,

    borderBottomWidth: 1,

    borderBottomColor: COLORS.border,

    gap: 12,
  },

  modalTitle: {

    color: COLORS.text,

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 25,
  },

  closeButton: {

    width: 43,

    height: 43,

    borderRadius: 14,

    backgroundColor: COLORS.card,

    alignItems: 'center',

    justifyContent: 'center',
  },

  optionCard: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    backgroundColor: COLORS.card,

    borderWidth: 1,

    borderColor: COLORS.border,

    borderRadius: 16,

    padding: 18,
  },

  selectedOption: {

    backgroundColor: '#26391D',

    borderColor: COLORS.primary,
  },

  modeButton: {

    flex: 1,

    backgroundColor: COLORS.card,

    borderWidth: 1,

    borderColor: COLORS.border,

    borderRadius: 20,

    padding: 18,

    gap: 10,
  },

  customTargetsCard: {

    backgroundColor: COLORS.card,

    borderRadius: 22,

    borderWidth: 1,

    borderColor: COLORS.border,

    padding: 18,

    gap: 18,
  },

  inputGroup: {

    gap: 8,
  },

  inputLabel: {

    color: COLORS.secondary,

    fontFamily: 'Inter_500Medium',

    fontSize: 12,
  },

  inputContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: COLORS.surface,

    borderWidth: 1,

    borderColor: COLORS.border,

    borderRadius: 14,

    paddingHorizontal: 15,

    gap: 10,
  },

  input: {

    flex: 1,

    minHeight: 50,

    color: COLORS.text,

    fontFamily: 'Inter_600SemiBold',

    fontSize: 16,
  },

  warningCard: {

    backgroundColor: '#33291F',

    borderRadius: 15,

    padding: 15,
  },

  warningText: {

    color: COLORS.orange,

    fontFamily: 'Inter_500Medium',

    fontSize: 12,

    lineHeight: 20,
  },

});
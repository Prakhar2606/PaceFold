import {
    useCallback,
    useEffect,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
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
    useFocusEffect,
    useRouter,
} from 'expo-router';

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Info,
    Plus,
    RefreshCw,
    Utensils,
} from 'lucide-react-native';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import MealCard from '@/components/nutrition/MealCard';

import EditFoodModal from '@/components/nutrition/EditFoodModal';

import NutritionTargetCard from '@/components/nutrition/NutritionTargetCard';

import HydrationCard from '@/components/nutrition/HydrationCard';

import {
    useFoodDiaryStore,
} from '@/store/useFoodDiaryStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    useNutritionStore,
} from '@/store/useNutritionStore';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import type {
    FoodDiaryEntry,
    MealType,
} from '@/types/foodDiary';

import type {
    MacroNutrients,
} from '@/types/nutrition';

export default function FoodScreen() {

  const router = useRouter();

  const profile = useFitnessStore(
    state => state.profile
  );

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const nutrition = useNutritionStore();

  const {

    selectedDate,

    summary,

    loading,

    saving,

    error,

    refresh,

    goToPreviousDay,

    goToNextDay,

    goToToday,

    deleteFood,

  } = useFoodDiaryStore();

  const [editingEntry, setEditingEntry] =
    useState<FoodDiaryEntry | null>(null);

  const [hydrated, setHydrated] =
    useState(false);

  const [targetError, setTargetError] =
    useState<string | null>(null);

  const ensurePlan = nutrition.ensurePlan;

  const today =
    FoodDiaryEngine.getLocalDate();

  const isToday =
    selectedDate === today;

  const busy =
    loading || saving;

  // WAIT FOR PERSISTED STORES

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(

        useFitnessStore.persist.hasHydrated() &&

        useNutritionStore.persist.hasHydrated()
      );
    };

    const unsubscribeFitness =
      useFitnessStore.persist.onFinishHydration(
        checkHydration
      );

    const unsubscribeNutrition =
      useNutritionStore.persist.onFinishHydration(
        checkHydration
      );

    checkHydration();

    return () => {

      unsubscribeFitness();

      unsubscribeNutrition();
    };

  }, []);

  // GENERATE PERSONALIZED NUTRITION PLAN

  useEffect(() => {

    if (!hydrated || !onboardingCompleted) {
      return;
    }

    try {

      ensurePlan(profile);

      setTargetError(null);

    } catch {

      setTargetError(
        'Unable to generate nutrition targets.'
      );
    }

  }, [
    hydrated,
    onboardingCompleted,
    profile,
    ensurePlan,
  ]);

  // REFRESH FOOD DIARY

  useFocusEffect(

    useCallback(() => {

      if (hydrated && onboardingCompleted) {

        void refresh();
      }

    }, [
      refresh,
      hydrated,
      onboardingCompleted,
    ])
  );

  // READ EFFECTIVE NUTRITION TARGETS

  const rawTargets = hydrated && !targetError

    ? nutrition.getEffectiveTargets()

    : null;

  const targets: MacroNutrients | null =

    rawTargets &&

    [
      rawTargets.calories,
      rawTargets.protein,
      rawTargets.carbohydrates,
      rawTargets.fat,
    ].every(
      value =>
        Number.isFinite(value) &&
        value >= 0
    ) &&

    rawTargets.calories > 0

      ? rawTargets

      : null;

  // OPEN FOOD SEARCH

  const openFoodSearch = (
    mealType: MealType
  ) => {

    if (busy) {
      return;
    }

    router.push({

      pathname: '/food-search',

      params: {

        mealType,

        date: selectedDate,
      },
    });
  };

  // DELETE FOOD

  const handleDelete = (
    entry: FoodDiaryEntry
  ) => {

    Alert.alert(

      'Remove food?',

      `Remove ${entry.foodName} from your diary?`,

      [

        {
          text: 'Cancel',
          style: 'cancel',
        },

        {
          text: 'Remove',
          style: 'destructive',

          onPress: async () => {

            const result =
              await deleteFood(entry.id);

            if (!result.success) {

              Alert.alert(
                'Error',
                result.message
              );
            }
          },
        },
      ]
    );
  };

  // SUGGEST MEAL BY TIME

  const suggestedMeal = (): MealType => {

    const hour = new Date().getHours();

    if (hour < 11) {
      return 'breakfast';
    }

    if (hour < 16) {
      return 'lunch';
    }

    if (hour < 19) {
      return 'snacks';
    }

    return 'dinner';
  };

  // LOADING STATE

  if (!hydrated) {

    return (

      <View style={styles.loadingScreen}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

      </View>
    );
  }

  if (!onboardingCompleted) {

    return <Redirect href="/" />;
  }

  return (

    <SafeAreaView
      edges={['top']}
      style={styles.container}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={

          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            colors={['#B6F43B']}
            tintColor="#B6F43B"
            progressBackgroundColor="#232725"
          />

        }
      >

        {/* BRAND HEADER */}

        <Animated.View
          entering={FadeInDown.duration(350)}
          style={styles.header}
        >

          <Text style={styles.brand}>

            pace<Text style={styles.lime}>
              fold.
            </Text>

          </Text>

          <Pressable
            style={styles.headerIcon}
            disabled={busy}
            onPress={goToToday}
            accessibilityLabel="Return to today"
          >

            <CalendarDays
              size={23}
              color="#B6F43B"
            />

          </Pressable>

        </Animated.View>

        {/* TITLE */}

        <View style={styles.headingSection}>

          <Text style={styles.eyebrow}>
            PERSONALIZED NUTRITION
          </Text>

          <Text style={styles.heading}>
            Fuel your body.
          </Text>

          <Text style={styles.subtitle}>
            Small choices. Stronger every day.
          </Text>

        </View>

        {/* DATE NAVIGATION */}

        <View style={styles.dateCard}>

          <Pressable
            style={styles.dateButton}
            disabled={busy}
            onPress={goToPreviousDay}
            accessibilityLabel="Previous day"
          >

            <ChevronLeft
              size={24}
              color="#F5F7F5"
            />

          </Pressable>

          <Pressable
            style={styles.dateCenter}
            disabled={busy}
            onPress={goToToday}
          >

            <Text style={styles.dateText}>

              {FoodDiaryEngine.formatDate(
                selectedDate
              )}

            </Text>

            <Text style={styles.subtitle}>
              {selectedDate}
            </Text>

          </Pressable>

          <Pressable
            style={styles.dateButton}
            disabled={isToday || busy}
            onPress={goToNextDay}
            accessibilityLabel="Next day"
          >

            <ChevronRight
              size={24}
              color={
                isToday
                  ? '#454A45'
                  : '#F5F7F5'
              }
            />

          </Pressable>

        </View>

        {/* NUTRITION TARGET ERROR */}

        {targetError && (

          <Text style={styles.errorText}>
            {targetError}
          </Text>

        )}

        {/* DIARY ERROR */}

        {error && (

          <View style={styles.errorCard}>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retry}
              onPress={refresh}
              disabled={busy}
            >

              <RefreshCw
                size={17}
                color="#B6F43B"
              />

              <Text style={styles.green}>
                Retry
              </Text>

            </Pressable>

          </View>

        )}

        {loading ? (

          <View style={styles.loadingCard}>

            <ActivityIndicator
              size="large"
              color="#B6F43B"
            />

            <Text style={styles.subtitle}>
              Loading nutrition diary...
            </Text>

          </View>

        ) : !error ? (

          <>

            {/* PERSONALIZED CALORIE TARGETS */}

            <Animated.View
              entering={FadeInDown.duration(400)}
            >

              <NutritionTargetCard
                summary={summary}
                targets={targets}
              />

            </Animated.View>

            {!isToday && (

              <Text style={styles.subtitle}>
                Historical food intake is compared
                with your current nutrition targets.
              </Text>

            )}

            {/* HYDRATION */}

            <Animated.View
              entering={
                FadeInDown.delay(100).duration(400)
              }
            >

              <HydrationCard
                date={selectedDate}
              />

            </Animated.View>

            {/* MEAL DIARY */}

            <View style={styles.sectionHeader}>

              <Text style={styles.sectionTitle}>
                Meal diary
              </Text>

              <Pressable
                style={styles.quickAdd}
                disabled={busy}
                onPress={() =>
                  openFoodSearch(suggestedMeal())
                }
              >

                <Plus
                  size={18}
                  color="#B6F43B"
                />

                <Text style={styles.green}>
                  Add food
                </Text>

              </Pressable>

            </View>

            {summary.meals.map((meal, index) => (

              <Animated.View
                key={meal.mealType}
                entering={
                  FadeInDown
                    .delay(index * 60)
                    .duration(300)
                }
              >

                <MealCard
                  meal={meal}
                  disabled={busy}
                  onAdd={() =>
                    openFoodSearch(meal.mealType)
                  }
                  onEdit={setEditingEntry}
                  onDelete={handleDelete}
                />

              </Animated.View>

            ))}

            {/* INFORMATION */}

            <View style={styles.infoCard}>

              <Info
                size={20}
                color="#69D9C3"
              />

              <View style={styles.flex}>

                <Text style={styles.infoTitle}>
                  Consistency over perfection.
                </Text>

                <Text style={styles.subtitle}>
                  Nutrition targets and food values
                  are estimates. Your food and water
                  records are stored locally.
                </Text>

              </View>

            </View>

            <View style={styles.footer}>

              <Utensils
                size={18}
                color="#8A948B"
              />

              <Text style={styles.footerText}>
                YOUR FITNESS. ON AUTOPILOT.
              </Text>

            </View>

          </>

        ) : null}

      </ScrollView>

      <EditFoodModal
        entry={editingEntry}
        visible={editingEntry !== null}
        onClose={() => setEditingEntry(null)}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: '#101211',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 18,
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },

  brand: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
  },

  lime: {
    color: '#B6F43B',
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingSection: {
    gap: 6,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.5,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 34,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  dateCard: {
    backgroundColor: '#232725',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },

  dateButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dateCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },

  dateText: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 24,
  },

  quickAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 10,
  },

  green: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  infoCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  infoTitle: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  footer: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },

  footerText: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    letterSpacing: 1.2,
  },

  loadingCard: {
    padding: 35,
    alignItems: 'center',
    gap: 15,
  },

  errorCard: {
    backgroundColor: '#321D1D',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },

  errorText: {
    color: '#FF6262',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
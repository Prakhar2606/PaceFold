
import { useMemo, useState } from 'react';

import {
    Alert,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    Activity,
    ArrowLeft,
    ChevronDown,
    ChevronUp,
    Dumbbell,
    PlusCircle,
    RefreshCw,
    Search,
    ShieldCheck,
    Timer,
    X,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import {
    EXERCISES,
    getExerciseById,
} from '@/data/exercises';

import { WorkoutEngine } from '@/engines/WorkoutEngine';

import { useFitnessStore } from '@/store/useFitnessStore';
import { useWorkoutStore } from '@/store/useWorkoutStore';

import type {
    Exercise,
    ExerciseDifficulty,
    ExerciseEquipment,
    MuscleGroup,
} from '@/types/workout';

type LibraryMode = 'browse' | 'add' | 'replace';

const MUSCLE_FILTERS: {
  label: string;
  value: MuscleGroup | 'all';
}[] = [
  { label: 'All', value: 'all' },
  { label: 'Chest', value: 'chest' },
  { label: 'Back', value: 'back' },
  { label: 'Shoulders', value: 'shoulders' },
  { label: 'Biceps', value: 'biceps' },
  { label: 'Triceps', value: 'triceps' },
  { label: 'Legs', value: 'legs' },
  { label: 'Glutes', value: 'glutes' },
  { label: 'Core', value: 'core' },
  { label: 'Full body', value: 'full-body' },
];

const EQUIPMENT_FILTERS: {
  label: string;
  value: ExerciseEquipment | 'all';
}[] = [
  { label: 'All equipment', value: 'all' },
  { label: 'Bodyweight', value: 'bodyweight' },
  { label: 'Dumbbells', value: 'dumbbells' },
  { label: 'Barbell', value: 'barbell' },
  { label: 'Machines', value: 'machine' },
  { label: 'Bands', value: 'resistance-band' },
];

const LEVEL_FILTERS: {
  label: string;
  value: ExerciseDifficulty | 'all';
}[] = [
  { label: 'All levels', value: 'all' },
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
];

interface FilterOption<T extends string> {
  label: string;
  value: T;
}

interface FilterRowProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

function FilterRow<T extends string>({
  options,
  value,
  onChange,
}: FilterRowProps<T>) {

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.filterRow}
    >

      {options.map((option) => {

        const selected = value === option.value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[
              styles.filterChip,
              selected && styles.activeChip,
            ]}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onChange(option.value);
            }}
          >

            <Text
              style={[
                styles.filterText,
                selected && styles.activeFilterText,
              ]}
            >
              {option.label}
            </Text>

          </Pressable>
        );
      })}

    </ScrollView>
  );
}

interface LibraryCardProps {
  exercise: Exercise;
  mode: LibraryMode;
  onSelect: () => void;
}

function LibraryCard({
  exercise,
  mode,
  onSelect,
}: LibraryCardProps) {

  const [expanded, setExpanded] = useState(false);

  const Icon =
    exercise.trackingMode === 'duration'
      ? Timer
      : exercise.equipment === 'bodyweight'
        ? Activity
        : Dumbbell;

  return (
    <View style={styles.exerciseCard}>

      <View style={styles.exerciseHeader}>

        <Pressable
          style={styles.exerciseMain}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
        >

          <View style={styles.exerciseIcon}>
            <Icon size={25} color="#B6F43B" />
          </View>

          <View style={styles.exerciseInfo}>

            <Text style={styles.exerciseName}>
              {exercise.name}
            </Text>

            <Text style={styles.exerciseMeta}>
              {exercise.muscleGroup}
              {' · '}
              {exercise.difficulty}
            </Text>

            <Text style={styles.equipmentText}>
              {exercise.equipment.replace(/-/g, ' ')}
            </Text>

          </View>

          {mode === 'browse' && (
            expanded
              ? <ChevronUp size={19} color="#A4AAA5" />
              : <ChevronDown size={19} color="#A4AAA5" />
          )}

        </Pressable>

        {mode !== 'browse' && (

          <Pressable
            style={styles.selectButton}
            accessibilityRole="button"
            accessibilityLabel={
              `${mode === 'add' ? 'Add' : 'Select'} ${exercise.name}`
            }
            onPress={onSelect}
          >

            {mode === 'add' ? (
              <PlusCircle size={26} color="#B6F43B" />
            ) : (
              <RefreshCw size={23} color="#69D9C3" />
            )}

          </Pressable>

        )}

      </View>

      {expanded && (

        <View style={styles.exerciseDetails}>

          <Text style={styles.detailHeading}>
            How to perform
          </Text>

          {exercise.instructions.map((step, index) => (
            <Text
              key={index}
              style={styles.instruction}
            >
              {index + 1}. {step}
            </Text>
          ))}

          <View style={styles.safetyHeader}>

            <ShieldCheck
              size={18}
              color="#F3A85B"
            />

            <Text style={styles.safetyTitle}>
              Safety tips
            </Text>

          </View>

          {exercise.safetyTips.map((tip, index) => (
            <Text
              key={index}
              style={styles.safetyText}
            >
              {'• '}{tip}
            </Text>
          ))}

        </View>

      )}

    </View>
  );
}

export default function ExerciseLibraryScreen() {

  const router = useRouter();

  const params = useLocalSearchParams<{
    mode?: string;
    dayIndex?: string;
    itemId?: string;
  }>();

  const mode: LibraryMode =
    params.mode === 'add' ||
    params.mode === 'replace'
      ? params.mode
      : 'browse';

  const dayIndex =
    params.dayIndex !== undefined
      ? Number(params.dayIndex)
      : -1;

  const itemId = params.itemId ?? '';

  const profile = useFitnessStore(
    (state) => state.profile
  );

  const weeklyPlan = useWorkoutStore(
    (state) => state.weeklyPlan
  );

  const addExercise = useWorkoutStore(
    (state) => state.addExercise
  );

  const replaceExercise = useWorkoutStore(
    (state) => state.replaceExercise
  );

  const [search, setSearch] = useState('');

  const [muscle, setMuscle] =
    useState<MuscleGroup | 'all'>('all');

  const [equipment, setEquipment] =
    useState<ExerciseEquipment | 'all'>('all');

  const [difficulty, setDifficulty] =
    useState<ExerciseDifficulty | 'all'>('all');

  const workout = weeklyPlan?.days.find(
    (day) => day.dayIndex === dayIndex
  )?.workout;

  const currentItem = workout?.exercises.find(
    (item) => item.id === itemId
  );

  const currentExercise = currentItem
    ? getExerciseById(currentItem.exerciseId)
    : undefined;

  const engine = useMemo(
    () => new WorkoutEngine(profile),
    [profile]
  );

  const availableExercises = useMemo(() => {

    if (mode === 'browse') {
      return EXERCISES;
    }

    if (!workout) {
      return [];
    }

    const usedIds = new Set(
      workout.exercises.map(
        (item) => item.exerciseId
      )
    );

    let candidates: Exercise[] = [];

    if (mode === 'add') {

      candidates =
        engine.getAvailableExercises();

    } else if (currentItem) {

      candidates =
        engine.getReplacementExercises(
          currentItem.exerciseId
        );
    }

    return candidates.filter((exercise) => {

      if (usedIds.has(exercise.id)) {
        return false;
      }

      if (workout.name === 'Active Recovery') {
        return (
          ['mobility', 'core'].includes(
            exercise.category
          ) ||
          exercise.id === 'march-in-place'
        );
      }

      return true;
    });

  }, [mode, workout, currentItem, engine]);

  const filteredExercises = useMemo(() => {

    const query = search.trim().toLowerCase();

    return availableExercises.filter((exercise) => {

      const matchesSearch =
        exercise.name.toLowerCase().includes(query) ||
        exercise.muscleGroup.includes(query) ||
        exercise.equipment.includes(query);

      const matchesMuscle =
        muscle === 'all' ||
        exercise.muscleGroup === muscle;

      const matchesEquipment =
        equipment === 'all' ||
        exercise.equipment === equipment;

      const matchesDifficulty =
        difficulty === 'all' ||
        exercise.difficulty === difficulty;

      return (
        matchesSearch &&
        matchesMuscle &&
        matchesEquipment &&
        matchesDifficulty
      );
    });

  }, [
    availableExercises,
    search,
    muscle,
    equipment,
    difficulty,
  ]);

  const handleSelect = (exercise: Exercise) => {

    if (mode === 'browse') {
      return;
    }

    if (!workout) {
      Alert.alert('Workout unavailable');
      return;
    }

    const result =
      mode === 'add'
        ? addExercise(dayIndex, exercise.id, profile)
        : replaceExercise(
            dayIndex,
            itemId,
            exercise.id,
            profile
          );

    if (!result.success) {
      Alert.alert(
        'Unable to update workout',
        result.message
      );
      return;
    }

    Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    ).catch(() => {});

    router.back();
  };

  const clearFilters = () => {
    setSearch('');
    setMuscle('all');
    setEquipment('all');
    setDifficulty('all');
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/train');
    }
  };

  const title =
    mode === 'add'
      ? 'Add exercise'
      : mode === 'replace'
        ? 'Replace exercise'
        : 'Exercise library';

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <Pressable
          style={styles.backButton}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={23} color="#F5F7F5" />
        </Pressable>

        <Text style={styles.heading}>
          {title}
        </Text>

      </View>

      <View style={styles.searchBox}>

        <Search size={21} color="#8A948B" />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search exercises..."
          placeholderTextColor="#8A948B"
          style={styles.searchInput}
          autoCorrect={false}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch('')}
            accessibilityLabel="Clear search"
          >
            <X size={20} color="#A4AAA5" />
          </Pressable>
        )}

      </View>

      {mode === 'replace' && currentExercise && (

        <View style={styles.replaceBanner}>

          <Text style={styles.replaceLabel}>
            REPLACING
          </Text>

          <Text style={styles.replaceName}>
            {currentExercise.name}
          </Text>

        </View>

      )}

      <View style={styles.filters}>

        <FilterRow<MuscleGroup | 'all'>
          options={MUSCLE_FILTERS}
          value={muscle}
          onChange={setMuscle}
        />

        <FilterRow<ExerciseEquipment | 'all'>
          options={EQUIPMENT_FILTERS}
          value={equipment}
          onChange={setEquipment}
        />

        <FilterRow<ExerciseDifficulty | 'all'>
          options={LEVEL_FILTERS}
          value={difficulty}
          onChange={setDifficulty}
        />

      </View>

      <View style={styles.resultHeader}>

        <Text style={styles.resultCount}>
          {filteredExercises.length}
          {' EXERCISES'}
        </Text>

        <Pressable onPress={clearFilters}>

          <Text style={styles.clearText}>
            Clear filters
          </Text>

        </Pressable>

      </View>

      <FlatList
        data={filteredExercises}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <LibraryCard
            exercise={item}
            mode={mode}
            onSelect={() => handleSelect(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>

            <Search size={42} color="#8A948B" />

            <Text style={styles.emptyTitle}>
              No exercises found
            </Text>

            <Text style={styles.emptyText}>
              {mode === 'browse'
                ? 'Try a different search or clear your filters.'
                : 'No matching unused exercises are available for this workout.'}
            </Text>

            <Pressable onPress={clearFilters}>
              <Text style={styles.clearText}>
                Reset filters
              </Text>
            </Pressable>

          </View>
        }
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 13,
  },

  backButton: {
    width: 44,
    height: 44,
    backgroundColor: '#232725',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heading: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 27,
  },

  searchBox: {
    marginHorizontal: 20,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 17,
    paddingHorizontal: 15,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    paddingVertical: 0,
  },

  filters: {
    paddingTop: 16,
    gap: 9,
  },

  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
  },

  filterChip: {
    backgroundColor: '#232725',
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#343B34',
  },

  activeChip: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  filterText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  activeFilterText: {
    color: '#101211',
  },

  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },

  resultCount: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1,
  },

  clearText: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 25,
    gap: 12,
  },

  exerciseCard: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    overflow: 'hidden',
  },

  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    gap: 8,
  },

  exerciseMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  exerciseIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  exerciseInfo: {
    flex: 1,
    gap: 5,
  },

  exerciseName: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  exerciseMeta: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    textTransform: 'capitalize',
  },

  equipmentText: {
    color: '#B6F43B',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    textTransform: 'capitalize',
  },

  selectButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  exerciseDetails: {
    borderTopWidth: 1,
    borderTopColor: '#343B34',
    padding: 16,
    gap: 10,
  },

  detailHeading: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  instruction: {
    color: '#D6DAD6',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 20,
  },

  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 6,
  },

  safetyTitle: {
    color: '#F3A85B',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  safetyText: {
    color: '#D5C7B5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  replaceBanner: {
    marginHorizontal: 20,
    marginTop: 15,
    backgroundColor: '#192925',
    borderRadius: 15,
    padding: 14,
    gap: 6,
  },

  replaceLabel: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1,
  },

  replaceName: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  empty: {
    alignItems: 'center',
    padding: 30,
    gap: 15,
  },

  emptyTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  emptyText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },
});

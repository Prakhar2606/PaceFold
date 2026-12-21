
import { useEffect, useState } from 'react';

import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    Clock,
    Dumbbell,
    Minus,
    Plus,
    X,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import AppButton from '@/components/common/AppButton';

import type {
    WorkoutExercise,
} from '@/types/workout';

import { getExerciseById } from '@/data/exercises';

interface EditorValues {
  sets: number;
  reps: number;
  durationSeconds: number;
  restSeconds: number;
}

interface ExerciseEditorProps {
  visible: boolean;
  item: WorkoutExercise | null;
  maxSets?: number;
  onClose: () => void;
  onSave: (values: EditorValues) => void;
}

interface CounterProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}

function Counter({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: CounterProps) {

  const changeValue = (amount: number) => {
    Haptics.selectionAsync().catch(() => {});

    onChange(
      Math.min(
        max,
        Math.max(min, value + amount)
      )
    );
  };

  return (
    <View style={styles.counterCard}>

      <Text style={styles.counterLabel}>
        {label}
      </Text>

      <View style={styles.counterRow}>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          disabled={value <= min}
          onPress={() => changeValue(-step)}
          style={[
            styles.counterButton,
            value <= min && styles.disabled,
          ]}
        >
          <Minus size={23} color="#B6F43B" />
        </Pressable>

        <Text style={styles.counterValue}>
          {value}{suffix}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          disabled={value >= max}
          onPress={() => changeValue(step)}
          style={[
            styles.counterButton,
            value >= max && styles.disabled,
          ]}
        >
          <Plus size={23} color="#B6F43B" />
        </Pressable>

      </View>

    </View>
  );
}

export default function ExerciseEditor({
  visible,
  item,
  maxSets = 5,
  onClose,
  onSave,
}: ExerciseEditorProps) {

  const [sets, setSets] = useState(2);
  const [reps, setReps] = useState(12);
  const [duration, setDuration] = useState(30);
  const [rest, setRest] = useState(60);

  useEffect(() => {

    if (item && visible) {
      setSets(Math.min(maxSets, item.sets));
      setReps(item.reps || 12);
      setDuration(item.durationSeconds || 30);
      setRest(item.restSeconds);
    }

  }, [item, visible, maxSets]);

  if (!item) {
    return null;
  }

  const exercise = getExerciseById(item.exerciseId);

  if (!exercise) {
    return null;
  }

  const isTimed = item.trackingMode === 'duration';

  const estimatedSeconds =
    sets * (isTimed ? duration : reps * 4) +
    Math.max(0, sets - 1) * rest +
    30;

  const handleSave = () => {

    onSave({
      sets,
      reps: isTimed ? 0 : reps,
      durationSeconds: isTimed ? duration : 0,
      restSeconds: rest,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >

      <View style={styles.overlay}>

        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel="Close exercise editor"
        />

        <SafeAreaView
          style={styles.sheet}
          edges={['bottom']}
        >

          <View style={styles.handle} />

          <View style={styles.header}>

            <Text style={styles.title}>
              Customize exercise
            </Text>

            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityLabel="Close"
              accessibilityRole="button"
            >
              <X size={23} color="#A4AAA5" />
            </Pressable>

          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >

            <View style={styles.exerciseHeader}>

              <View style={styles.iconBox}>
                <Dumbbell
                  size={28}
                  color="#B6F43B"
                />
              </View>

              <View style={styles.exerciseInfo}>

                <Text style={styles.exerciseName}>
                  {exercise.name}
                </Text>

                <Text style={styles.meta}>
                  {exercise.muscleGroup}
                  {' · '}
                  {exercise.category}
                </Text>

              </View>

            </View>

            <Counter
              label="Sets"
              value={sets}
              min={1}
              max={maxSets}
              onChange={setSets}
            />

            {isTimed ? (

              <Counter
                label="Hold duration"
                value={duration}
                min={10}
                max={180}
                step={5}
                suffix="s"
                onChange={setDuration}
              />

            ) : (

              <Counter
                label="Repetitions"
                value={reps}
                min={1}
                max={30}
                onChange={setReps}
              />

            )}

            <Counter
              label="Rest between sets"
              value={rest}
              min={15}
              max={300}
              step={15}
              suffix="s"
              onChange={setRest}
            />

            <View style={styles.timeCard}>

              <Clock size={21} color="#69D9C3" />

              <Text style={styles.timeLabel}>
                Estimated exercise time
              </Text>

              <Text style={styles.timeValue}>
                {Math.ceil(estimatedSeconds / 60)} min
              </Text>

            </View>

            <Text style={styles.note}>
              Choose a comfortable intensity.
              Do not train through pain.
            </Text>

          </ScrollView>

          <View style={styles.footer}>

            <AppButton
              title="Save changes"
              showArrow={false}
              onPress={handleSave}
            />

          </View>

        </SafeAreaView>

      </View>

    </Modal>
  );
}

const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },

  backdrop: {
    flex: 1,
  },

  sheet: {
    backgroundColor: '#191D1A',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  handle: {
    width: 42,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#505850',
    alignSelf: 'center',
    marginBottom: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },

  title: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    gap: 14,
    paddingBottom: 12,
  },

  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 8,
  },

  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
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
    fontSize: 16,
  },

  meta: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    textTransform: 'capitalize',
  },

  counterCard: {
    backgroundColor: '#232725',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },

  counterLabel: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },

  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#405332',
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  counterValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
  },

  disabled: {
    opacity: 0.35,
  },

  timeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 12,
  },

  timeLabel: {
    flex: 1,
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },

  timeValue: {
    color: '#69D9C3',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  note: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  footer: {
    paddingVertical: 12,
  },
});

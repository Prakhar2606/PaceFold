
import { useState } from 'react';

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Animated, {
    FadeIn,
} from 'react-native-reanimated';

import {
    Activity,
    ChevronDown,
    ChevronUp,
    Dumbbell,
    Pencil,
    RefreshCw,
    ShieldCheck,
    Timer,
    Trash2,
} from 'lucide-react-native';

import type { LucideIcon } from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import type {
    WorkoutExercise,
} from '@/types/workout';

import { getExerciseById } from '@/data/exercises';

interface ExerciseCardProps {
  item: WorkoutExercise;
  index: number;
  onEdit?: () => void;
  onReplace?: () => void;
  onRemove?: () => void;
}

interface ActionProps {
  icon: LucideIcon;
  label: string;
  color: string;
  onPress: () => void;
}

function ActionButton({
  icon: Icon,
  label,
  color,
  onPress,
}: ActionProps) {

  return (
    <Pressable
      style={styles.actionButton}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
    >

      <Icon size={20} color={color} />

      <Text style={[styles.actionText, { color }]}>
        {label}
      </Text>

    </Pressable>
  );
}

export default function ExerciseCard({
  item,
  index,
  onEdit,
  onReplace,
  onRemove,
}: ExerciseCardProps) {

  const [expanded, setExpanded] = useState(false);

  const exercise = getExerciseById(item.exerciseId);

  if (!exercise) {
    return null;
  }

  const isTimed = item.trackingMode === 'duration';

  const Icon = isTimed
    ? Timer
    : exercise.equipment === 'bodyweight'
      ? Activity
      : Dumbbell;

  const handleExpand = () => {
    Haptics.selectionAsync().catch(() => {});
    setExpanded((previous) => !previous);
  };

  return (
    <View style={styles.card}>

      <Pressable
        style={styles.header}
        onPress={handleExpand}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >

        <View style={styles.iconBox}>
          <Icon size={25} color="#B6F43B" />
        </View>

        <View style={styles.info}>

          <Text style={styles.index}>
            EXERCISE {
              String(index + 1).padStart(2, '0')
            }
          </Text>

          <Text style={styles.name}>
            {exercise.name}
          </Text>

          <Text style={styles.meta}>
            {exercise.muscleGroup}
            {' · '}
            {exercise.difficulty}
          </Text>

          <Text style={styles.target}>
            {item.sets} sets × {
              isTimed
                ? `${item.durationSeconds} sec`
                : `${item.reps} reps`
            }
          </Text>

        </View>

        {expanded ? (
          <ChevronUp size={20} color="#A4AAA5" />
        ) : (
          <ChevronDown size={20} color="#A4AAA5" />
        )}

      </Pressable>

      {expanded && (

        <Animated.View
          entering={FadeIn.duration(220)}
          style={styles.details}
        >

          <View style={styles.statsRow}>

            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {item.sets}
              </Text>
              <Text style={styles.statLabel}>Sets</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {isTimed
                  ? `${item.durationSeconds}s`
                  : item.reps}
              </Text>
              <Text style={styles.statLabel}>
                {isTimed ? 'Duration' : 'Reps'}
              </Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {item.restSeconds}s
              </Text>
              <Text style={styles.statLabel}>Rest</Text>
            </View>

          </View>

          {(onEdit || onReplace || onRemove) && (

            <View style={styles.actions}>

              {onEdit && (
                <ActionButton
                  icon={Pencil}
                  label="Edit"
                  color="#B6F43B"
                  onPress={onEdit}
                />
              )}

              {onReplace && (
                <ActionButton
                  icon={RefreshCw}
                  label="Replace"
                  color="#69D9C3"
                  onPress={onReplace}
                />
              )}

              {onRemove && (
                <ActionButton
                  icon={Trash2}
                  label="Remove"
                  color="#FF6262"
                  onPress={onRemove}
                />
              )}

            </View>

          )}

          <Text style={styles.sectionTitle}>
            Equipment
          </Text>

          <Text style={styles.description}>
            {exercise.equipment.replace(/-/g, ' ')}
          </Text>

          <Text style={styles.sectionTitle}>
            How to perform
          </Text>

          {exercise.instructions.map(
            (instruction, i) => (
              <View
                key={i}
                style={styles.instructionRow}
              >

                <Text style={styles.number}>
                  {i + 1}.
                </Text>

                <Text style={styles.instruction}>
                  {instruction}
                </Text>

              </View>
            )
          )}

          <View style={styles.safetyBox}>

            <View style={styles.safetyHeader}>

              <ShieldCheck
                size={19}
                color="#F3A85B"
              />

              <Text style={styles.safetyTitle}>
                Safety tips
              </Text>

            </View>

            {exercise.safetyTips.map((tip, i) => (
              <Text
                key={i}
                style={styles.safetyText}
              >
                {'• '}{tip}
              </Text>
            ))}

          </View>

        </Animated.View>

      )}

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    overflow: 'hidden',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    gap: 12,
  },

  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    flex: 1,
    gap: 5,
  },

  index: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    color: '#8A948B',
    letterSpacing: 1,
  },

  name: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    color: '#F5F7F5',
  },

  meta: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#A4AAA5',
    textTransform: 'capitalize',
  },

  target: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#B6F43B',
  },

  details: {
    borderTopWidth: 1,
    borderTopColor: '#343B34',
    padding: 16,
    gap: 14,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  stat: {
    flex: 1,
    backgroundColor: '#191D1A',
    borderRadius: 14,
    alignItems: 'center',
    padding: 12,
    gap: 5,
  },

  statValue: {
    color: '#B6F43B',
    fontSize: 23,
    fontFamily: 'SpaceGrotesk_700Bold',
  },

  statLabel: {
    color: '#A4AAA5',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },

  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#191D1A',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 7,
  },

  actionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  description: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    textTransform: 'capitalize',
  },

  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },

  number: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  instruction: {
    flex: 1,
    color: '#D6DAD6',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  safetyBox: {
    backgroundColor: '#30291F',
    borderRadius: 14,
    padding: 14,
    gap: 9,
  },

  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
});

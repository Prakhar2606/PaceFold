import { useState } from 'react';

import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Animated, {
    FadeIn,
} from 'react-native-reanimated';

import {
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Dumbbell,
    Trash2,
} from 'lucide-react-native';

import type {
    WorkoutHistoryRecord,
} from '@/types/history';

import { AnalyticsEngine } from '@/engines/AnalyticsEngine';

interface WorkoutHistoryCardProps {

  record: WorkoutHistoryRecord;

  onDelete: () => void;
}

export default function WorkoutHistoryCard({
  record,
  onDelete,
}: WorkoutHistoryCardProps) {

  const [expanded, setExpanded] =
    useState(false);

  const completed =
    record.status === 'completed';

  const date = new Date(
    record.finishedAt
  ).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const stats = [

    {
      label: 'Exercises',
      value:
        `${record.completedExercises}/${record.totalExercises}`,
    },

    {
      label: 'Sets',
      value:
        `${record.completedSets}/${record.totalSets}`,
    },

    {
      label: 'Repetitions',
      value: String(record.totalReps),
    },

    {
      label: 'Hold time',
      value:
        AnalyticsEngine.formatDuration(
          record.totalHoldSeconds
        ),
    },
  ];

  const handleDelete = () => {

    Alert.alert(
      'Delete workout?',
      'This workout will be removed from your history and statistics.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <View style={styles.card}>

      <Pressable
        style={styles.header}
        accessibilityRole="button"
        accessibilityState={{
          expanded,
        }}
        onPress={() =>
          setExpanded(!expanded)
        }
      >

        <View style={styles.iconBox}>

          <Dumbbell
            size={24}
            color="#B6F43B"
          />

        </View>

        <View style={styles.info}>

          <Text style={styles.name}>
            {record.workoutName}
          </Text>

          <Text style={styles.date}>
            {date}
          </Text>

          <View style={styles.meta}>

            <Clock
              size={13}
              color="#A4AAA5"
            />

            <Text style={styles.metaText}>
              {AnalyticsEngine.formatDuration(
                record.durationSeconds
              )}
            </Text>

            <Text
              style={[
                styles.status,
                {
                  color: completed
                    ? '#69D9C3'
                    : '#F3A85B',
                },
              ]}
            >
              {completed
                ? 'Completed'
                : 'Partial'}
            </Text>

          </View>

        </View>

        {expanded ? (

          <ChevronUp
            size={20}
            color="#A4AAA5"
          />

        ) : (

          <ChevronDown
            size={20}
            color="#A4AAA5"
          />

        )}

      </Pressable>

      {expanded && (

        <Animated.View
          entering={FadeIn.duration(250)}
          style={styles.details}
        >

          <View style={styles.completionRow}>

            <CheckCircle2
              size={19}
              color="#B6F43B"
            />

            <Text style={styles.completionText}>
              Workout completion
            </Text>

            <Text style={styles.percentage}>
              {Math.round(
                record.completionPercentage
              )}%
            </Text>

          </View>

          <View style={styles.progressTrack}>

            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      record.completionPercentage
                    )
                  )}%`,
                },
              ]}
            />

          </View>

          <View style={styles.statsGrid}>

            {stats.map((stat) => (

              <View
                key={stat.label}
                style={styles.stat}
              >

                <Text style={styles.statValue}>
                  {stat.value}
                </Text>

                <Text style={styles.statLabel}>
                  {stat.label}
                </Text>

              </View>

            ))}

          </View>

          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
            accessibilityRole="button"
          >

            <Trash2
              size={17}
              color="#FF6262"
            />

            <Text style={styles.deleteText}>
              Delete workout
            </Text>

          </Pressable>

        </Animated.View>

      )}

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 20,
    overflow: 'hidden',
  },

  header: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    flex: 1,
    gap: 5,
  },

  name: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  date: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },

  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },

  metaText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  status: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  details: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#343B34',
    gap: 15,
  },

  completionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  completionText: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  percentage: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  progressTrack: {
    height: 6,
    backgroundColor: '#343B34',
    borderRadius: 6,
    overflow: 'hidden',
  },

  progressFill: {
    height: 6,
    backgroundColor: '#B6F43B',
    borderRadius: 6,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: '#191D1A',
    borderRadius: 14,
    padding: 14,
    gap: 5,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 20,
  },

  statLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },

  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 10,
  },

  deleteText: {
    color: '#FF6262',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
});
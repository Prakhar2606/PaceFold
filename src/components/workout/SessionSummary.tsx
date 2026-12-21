
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Activity,
    CheckCircle2,
    Clock,
    Dumbbell,
    Layers,
    Timer,
    Trophy,
    type LucideIcon,
} from 'lucide-react-native';

import Animated, {
    FadeInDown,
    ZoomIn,
} from 'react-native-reanimated';

import AppButton from '@/components/common/AppButton';

import type {
    WorkoutSessionResult,
} from '@/types/session';

interface SessionSummaryProps {
  result: WorkoutSessionResult;
  onFinish: () => void;
}

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
}

function StatCard({
  icon: Icon,
  value,
  label,
}: StatCardProps) {

  return (
    <View style={styles.statCard}>

      <Icon size={23} color="#B6F43B" />

      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>

    </View>
  );
}

function formatTime(seconds: number): string {

  const minutes = Math.floor(seconds / 60);

  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining
  ).padStart(2, '0')}`;
}

export default function SessionSummary({
  result,
  onFinish,
}: SessionSummaryProps) {

  const completed =
    result.status === 'completed';

  return (
    <View style={styles.container}>

      <Animated.View
        entering={ZoomIn.duration(500)}
        style={styles.heroIcon}
      >

        {completed ? (

          <Trophy
            size={54}
            strokeWidth={1.7}
            color="#B6F43B"
          />

        ) : (

          <CheckCircle2
            size={54}
            color="#69D9C3"
          />

        )}

      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(150)}
        style={styles.headingSection}
      >

        <Text style={styles.eyebrow}>
          {completed
            ? 'WORKOUT COMPLETED'
            : 'SESSION ENDED'}
        </Text>

        <Text style={styles.heading}>
          {completed
            ? 'You crushed it!'
            : 'Every effort counts.'}
        </Text>

        <Text style={styles.subtitle}>
          {result.workoutName}
        </Text>

      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(250)}
        style={styles.statsGrid}
      >

        <View style={styles.statsRow}>

          <StatCard
            icon={Clock}
            value={formatTime(
              result.durationSeconds
            )}
            label="Workout duration"
          />

          <StatCard
            icon={Dumbbell}
            value={`${result.completedExercises}/${result.totalExercises}`}
            label="Exercises completed"
          />

        </View>

        <View style={styles.statsRow}>

          <StatCard
            icon={Layers}
            value={`${result.completedSets}/${result.totalSets}`}
            label="Sets completed"
          />

          <StatCard
            icon={Activity}
            value={String(result.totalReps)}
            label="Total repetitions"
          />

        </View>

        {result.totalHoldSeconds > 0 && (

          <View style={styles.statsRow}>

            <StatCard
              icon={Timer}
              value={`${result.totalHoldSeconds}s`}
              label="Total hold time"
            />

          </View>

        )}

      </Animated.View>

      <View style={styles.progressCard}>

        <View style={styles.progressHeader}>

          <Text style={styles.progressLabel}>
            Workout completion
          </Text>

          <Text style={styles.progressValue}>
            {result.completionPercentage}%
          </Text>

        </View>

        <View style={styles.progressTrack}>

          <View
            style={[
              styles.progressFill,
              {
                width:
                  `${result.completionPercentage}%`,
              },
            ]}
          />

        </View>

      </View>

      <Text style={styles.note}>
        Take time to cool down, hydrate
        and recover comfortably.
      </Text>

      <AppButton
        title="Finish workout"
        onPress={onFinish}
      />

      <Text style={styles.footer}>
        CONSISTENCY OVER PERFECTION.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    gap: 23,
    paddingVertical: 20,
  },

  heroIcon: {
    alignSelf: 'center',
    width: 115,
    height: 115,
    borderRadius: 58,
    borderWidth: 2,
    borderColor: '#B6F43B',
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingSection: {
    alignItems: 'center',
    gap: 9,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
    textAlign: 'center',
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
  },

  statsGrid: {
    gap: 12,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 29,
  },

  statLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },

  progressCard: {
    backgroundColor: '#192925',
    borderRadius: 20,
    padding: 18,
    gap: 15,
  },

  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  progressLabel: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },

  progressValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  progressTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#304A40',
    overflow: 'hidden',
  },

  progressFill: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#B6F43B',
  },

  note: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  footer: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
  },
});

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    Dumbbell,
    Plus,
    SkipForward,
} from 'lucide-react-native';

import SessionRing from '@/components/workout/SessionRing';

interface RestScreenProps {
  remainingSeconds: number;
  totalSeconds: number;
  nextExerciseName: string;
  nextExerciseTarget: string;
  isPaused: boolean;
  onAddRest: () => void;
  onSkipRest: () => void;
}

function formatTime(seconds: number): string {

  const minutes = Math.floor(seconds / 60);

  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining
  ).padStart(2, '0')}`;
}

export default function RestScreen({
  remainingSeconds,
  totalSeconds,
  nextExerciseName,
  nextExerciseTarget,
  isPaused,
  onAddRest,
  onSkipRest,
}: RestScreenProps) {

  return (
    <View style={styles.container}>

      <CheckCircle2
        size={45}
        color="#69D9C3"
        strokeWidth={1.7}
      />

      <Text style={styles.eyebrow}>
        SET COMPLETED
      </Text>

      <Text style={styles.heading}>
        Rest & recover.
      </Text>

      <Text style={styles.subtitle}>
        Take a moment. You've earned it.
      </Text>

      <SessionRing
        value={formatTime(remainingSeconds)}
        label={
          isPaused
            ? 'PAUSED'
            : 'RECOVERY TIME'
        }
        progress={
          remainingSeconds /
          Math.max(1, totalSeconds)
        }
        color="#69D9C3"
        size={240}
      />

      <View style={styles.nextCard}>

        <View style={styles.iconBox}>

          <Dumbbell
            size={27}
            color="#69D9C3"
          />

        </View>

        <View style={styles.nextInfo}>

          <Text style={styles.nextLabel}>
            UP NEXT
          </Text>

          <Text style={styles.nextName}>
            {nextExerciseName}
          </Text>

          <Text style={styles.subtitle}>
            {nextExerciseTarget}
          </Text>

        </View>

      </View>

      <View style={styles.actions}>

        <Pressable
          accessibilityRole="button"
          disabled={isPaused}
          onPress={onAddRest}
          style={[
            styles.button,
            isPaused && styles.disabled,
          ]}
        >

          <Plus size={20} color="#69D9C3" />

          <Text style={styles.buttonText}>
            15 seconds
          </Text>

        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={isPaused}
          onPress={onSkipRest}
          style={[
            styles.button,
            isPaused && styles.disabled,
          ]}
        >

          <SkipForward
            size={20}
            color="#69D9C3"
          />

          <Text style={styles.buttonText}>
            Skip rest
          </Text>

        </Pressable>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    alignItems: 'center',
    gap: 13,
  },

  eyebrow: {
    color: '#69D9C3',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 33,
    textAlign: 'center',
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 20,
  },

  nextCard: {
    width: '100%',
    backgroundColor: '#192925',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#304A40',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#263C34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  nextInfo: {
    flex: 1,
    gap: 5,
  },

  nextLabel: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1,
  },

  nextName: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  actions: {
    flexDirection: 'row',
    gap: 12,
  },

  button: {
    flex: 1,
    backgroundColor: '#192925',
    borderWidth: 1,
    borderColor: '#304A40',
    borderRadius: 16,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  buttonText: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },

  disabled: {
    opacity: 0.4,
  },
});
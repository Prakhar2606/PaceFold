

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import {
    ArrowUpRight,
    Sparkles,
} from 'lucide-react-native';

interface AutopilotCardProps {
  workoutMinutes: number;
  onPress: () => void;
}

export default function AutopilotCard({
  workoutMinutes,
  onPress,
}: AutopilotCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
    >
      <LinearGradient
        colors={['#2C4020', '#19241A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Sparkles
              size={23}
              color="#B6F43B"
            />
          </View>

          <Text style={styles.label}>
            FITNESS AUTOPILOT
          </Text>

          <ArrowUpRight
            size={23}
            color="#B6F43B"
          />
        </View>

        <Text style={styles.title}>
          Your next move is ready.
        </Text>

        <Text style={styles.description}>
          Explore your {workoutMinutes}-minute
          training plan based on your
          fitness preferences.
        </Text>

        <View style={styles.status}>
          <View style={styles.dot} />

          <Text style={styles.statusText}>
            PERSONAL PLAN AVAILABLE
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#405332',
    gap: 14,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#384D25',
    justifyContent: 'center',
    alignItems: 'center',
  },

  label: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    color: '#B6F43B',
    fontSize: 10,
    letterSpacing: 1,
  },

  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: '#F5F7F5',
    fontSize: 25,
    lineHeight: 30,
  },

  description: {
    fontFamily: 'Inter_400Regular',
    color: '#BCC8B6',
    fontSize: 13,
    lineHeight: 21,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B6F43B',
  },

  statusText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#B6F43B',
    fontSize: 9,
    letterSpacing: 0.8,
  },
});

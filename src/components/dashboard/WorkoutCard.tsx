

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import {
    Clock,
    Dumbbell,
    Zap,
} from 'lucide-react-native';

import AppButton from '@/components/common/AppButton';

interface WorkoutCardProps {
  title: string;
  duration: number;
  level: string;
  onPress: () => void;
}

export default function WorkoutCard({
  title,
  duration,
  level,
  onPress,
}: WorkoutCardProps) {
  return (
    <View style={styles.card}>
      <LinearGradient
        colors={['#344727', '#191D1A']}
        style={styles.hero}
      >
        <View style={styles.heroCircle}>
          <Dumbbell
            size={76}
            color="#B6F43B"
            strokeWidth={1.5}
          />
        </View>

        <View style={styles.tag}>
          <Zap size={13} color="#B6F43B" />

          <Text style={styles.tagText}>
            FOR YOU
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.label}>
          YOUR TRAINING PLAN
        </Text>

        <Text style={styles.title}>
          {title}
        </Text>

        <View style={styles.meta}>
          <Clock
            size={17}
            color="#A4AAA5"
          />

          <Text style={styles.metaText}>
            {duration} min
          </Text>

          <Dumbbell
            size={17}
            color="#A4AAA5"
          />

          <Text style={styles.metaText}>
            {level}
          </Text>
        </View>

        <AppButton
          title="View workout"
          onPress={onPress}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#232725',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#343B34',
  },

  hero: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: '#536D36',
    backgroundColor: '#222F1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tag: {
    position: 'absolute',
    top: 15,
    left: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#101211',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },

  tagText: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },

  content: {
    padding: 20,
    gap: 14,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.2,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 27,
  },

  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },

  metaText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    textTransform: 'capitalize',
  },
});

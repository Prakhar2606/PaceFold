import {
    useEffect,
    useMemo,
} from 'react';

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import {
    ArrowUpRight,
    Trophy,
    Zap,
} from 'lucide-react-native';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

interface Props {
  onPress?: () => void;
}

export default function LevelCard({
  onPress,
}: Props) {

  const transactions =
    useGamificationStore(
      state => state.transactions
    );

  const stats = useMemo(() => {

    return new GamificationEngine(
      transactions
    ).getLevelProgress();

  }, [transactions]);

  const progress = useSharedValue(0);

  useEffect(() => {

    progress.value = withTiming(

      stats.percentage / 100,

      { duration: 850 }
    );

  }, [stats.percentage, progress]);

  const animatedStyle =
    useAnimatedStyle(() => ({

      width: `${progress.value * 100}%`,
    }));

  return (

    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={
        onPress ? 'button' : undefined
      }
    >

      <LinearGradient
        colors={[
          '#2C4020',
          '#191D1A',
        ]}
        style={styles.card}
      >

        <View style={styles.header}>

          <Trophy
            size={19}
            color="#B6F43B"
          />

          <Text style={styles.eyebrow}>
            YOUR FITNESS JOURNEY
          </Text>

          <View style={{ flex: 1 }} />

          {onPress && (

            <ArrowUpRight
              size={21}
              color="#B6F43B"
            />
          )}

        </View>

        <View style={styles.main}>

          <View style={styles.levelBox}>

            <Text style={styles.level}>
              {stats.level}
            </Text>

            <Text style={styles.levelLabel}>
              LEVEL
            </Text>

          </View>

          <View style={styles.details}>

            <Text style={styles.subtitle}>
              CURRENT RANK
            </Text>

            <Text style={styles.rank}>
              {stats.rank}
            </Text>

            <View style={styles.xpRow}>

              <Zap
                size={16}
                color="#B6F43B"
                fill="#B6F43B"
              />

              <Text style={styles.xp}>
                {stats.totalXP.toLocaleString()}
                {' '}XP earned
              </Text>

            </View>

          </View>

        </View>

        <View style={styles.progressTrack}>

          <Animated.View
            style={[
              styles.progressFill,
              animatedStyle,
            ]}
          />

        </View>

        <View style={styles.footer}>

          <Text style={styles.subtitle}>
            {stats.currentLevelXP}
            {' / '}
            {stats.requiredXP} XP
          </Text>

          <Text style={styles.nextLevel}>
            Level {stats.level + 1}
          </Text>

        </View>

        <Text style={styles.note}>

          {stats.remainingXP} XP to your next level

        </Text>

      </LinearGradient>

    </Pressable>
  );
}

const styles = StyleSheet.create({

  card: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#405332',
    gap: 17,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.2,
  },

  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  levelBox: {
    width: 78,
    height: 85,
    backgroundColor: '#344B26',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#527D13',
    alignItems: 'center',
    justifyContent: 'center',
  },

  level: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 39,
  },

  levelLabel: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 1.5,
  },

  details: {
    flex: 1,
    gap: 7,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  rank: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  xp: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },

  progressTrack: {
    height: 9,
    backgroundColor: '#343B34',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 10,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  nextLevel: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  note: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },
});
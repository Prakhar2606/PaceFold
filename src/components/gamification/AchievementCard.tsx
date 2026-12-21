
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    Crown,
    Droplets,
    Dumbbell,
    Flame,
    Lock,
    Star,
    Utensils,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import * as Haptics from 'expo-haptics';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import {
    ACHIEVEMENT_TIER_COLORS,
    type AchievementProgress,
} from '@/types/achievement';

const CATEGORY_ICONS = {

  workout: Dumbbell,

  nutrition: Utensils,

  hydration: Droplets,

  consistency: Flame,

  level: Star,

  special: Crown,
};

interface Props {

  progress: AchievementProgress;

  onPress: () => void;
}

export default function AchievementCard({

  progress,

  onPress,

}: Props) {

  const {

    achievement,

    unlocked,

    percentage,

    currentValue,

  } = progress;

  const Icon =
    CATEGORY_ICONS[achievement.category];

  const tierColor =
    ACHIEVEMENT_TIER_COLORS[achievement.tier];

  const color =
    unlocked ? tierColor : '#8A948B';

  const scale = useSharedValue(1);

  const animatedStyle =
    useAnimatedStyle(() => ({

      transform: [
        { scale: scale.value },
      ],
    }));

  return (

    <Animated.View
      style={[
        styles.wrapper,
        animatedStyle,
      ]}
    >

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          `${achievement.name}, ${
            unlocked ? 'unlocked' : 'locked'
          }, ${percentage} percent`
        }
        onPressIn={() => {

          scale.value = withSpring(0.96);
        }}
        onPressOut={() => {

          scale.value = withSpring(1);
        }}
        onPress={() => {

          void Haptics.selectionAsync()
            .catch(() => {});

          onPress();
        }}
      >

        <LinearGradient
          colors={

            unlocked

              ? ['#292E27', '#191D1A']

              : ['#232725', '#191D1A']
          }
          style={[
            styles.card,
            {
              borderColor:
                unlocked
                  ? `${tierColor}66`
                  : '#343B34',
            },
          ]}
        >

          <View style={styles.status}>

            {unlocked ? (

              <CheckCircle2
                size={17}
                color={tierColor}
              />

            ) : (

              <Lock
                size={15}
                color="#69746B"
              />
            )}

          </View>

          <View
            style={[
              styles.badge,
              {
                borderColor: color,
                backgroundColor: `${color}15`,
              },
            ]}
          >

            <Icon
              size={28}
              color={color}
              strokeWidth={1.8}
            />

          </View>

          <Text
            style={styles.name}
            numberOfLines={2}
          >
            {achievement.name}
          </Text>

          <Text
            style={[
              styles.tier,
              { color },
            ]}
          >
            {achievement.tier.toUpperCase()}
          </Text>

          <Text
            style={[
              styles.xp,
              { color },
            ]}
          >
            +{achievement.xp} XP
          </Text>

          <View style={styles.track}>

            <View
              style={[
                styles.fill,
                {
                  width: `${percentage}%`,
                  backgroundColor: color,
                },
              ]}
            />

          </View>

          <Text style={styles.progressText}>

            {unlocked

              ? 'Unlocked'

              : `${currentValue} / ${achievement.target}`}

          </Text>

        </LinearGradient>

      </Pressable>

    </Animated.View>
  );
}

const styles = StyleSheet.create({

  wrapper: {
    width: '48%',
  },

  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 9,
    minHeight: 220,
  },

  status: {
    alignSelf: 'flex-end',
    height: 18,
  },

  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    textAlign: 'center',
    minHeight: 34,
  },

  tier: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    letterSpacing: 1,
  },

  xp: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 16,
  },

  track: {
    width: '100%',
    height: 5,
    borderRadius: 8,
    backgroundColor: '#343B34',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 8,
  },

  progressText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
  },
});
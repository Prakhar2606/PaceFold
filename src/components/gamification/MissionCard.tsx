
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    ChevronRight,
    Clock,
    Droplets,
    Dumbbell,
    HeartPulse,
    Star,
    Trophy,
    Utensils,
} from 'lucide-react-native';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import type {
    MissionId,
    MissionProgress,
} from '@/types/mission';

interface Props {

  item: MissionProgress;

  index?: number;

  onPress?: () => void;

  actionLabel?: string;
}

const ICONS = {

  'daily-workout': Dumbbell,

  'daily-meals': Utensils,

  'daily-hydration': Droplets,

  'daily-recovery': HeartPulse,

  'perfect-day': Star,

  'weekly-workout': Trophy,

  'weekly-nutrition': Utensils,

  'weekly-hydration': Droplets,

};

const getColor = (id: MissionId): string => {

  if (
    id === 'daily-hydration' ||
    id === 'weekly-hydration' ||
    id === 'daily-recovery'
  ) {
    return '#69D9C3';
  }

  if (
    id === 'perfect-day' ||
    id === 'weekly-workout'
  ) {
    return '#FACC15';
  }

  return '#B6F43B';
};

export default function MissionCard({

  item,

  index = 0,

  onPress,

  actionLabel = 'Continue mission',

}: Props) {

  const Icon = ICONS[item.mission.id];

  const color = getColor(item.mission.id);

  const handlePress = () => {

    void Haptics.selectionAsync()
      .catch(() => {});

    onPress?.();
  };

  return (

    <Animated.View
      entering={
        FadeInDown
          .delay(index * 60)
          .duration(350)
      }
      style={[
        styles.card,

        item.completed &&
          styles.completedCard,
      ]}
    >

      <View style={styles.row}>

        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: `${color}20`,
            },
          ]}
        >

          <Icon
            size={26}
            color={color}
          />

        </View>

        <View style={styles.flex}>

          <Text style={styles.title}>
            {item.mission.title}
          </Text>

          <Text style={styles.subtitle}>
            {item.mission.description}
          </Text>

        </View>

        <Text
          style={[
            styles.xp,
            { color },
          ]}
        >
          +{item.mission.xp} XP
        </Text>

      </View>

      <View style={styles.progressHeader}>

        <Text style={styles.subtitle}>
          Progress
        </Text>

        <Text
          style={[
            styles.progressText,
            { color },
          ]}
        >
          {item.current} / {item.target}
        </Text>

      </View>

      <View style={styles.track}>

        <View
          style={[
            styles.fill,
            {
              width: `${item.percentage}%`,
              backgroundColor: color,
            },
          ]}
        />

      </View>

      {item.completed ? (

        <View style={styles.statusRow}>

          <CheckCircle2
            size={19}
            color="#B6F43B"
          />

          <Text style={styles.success}>

            {item.rewarded

              ? 'Completed · XP earned'

              : 'Completed · Reward pending'}

          </Text>

        </View>

      ) : onPress ? (

        <Pressable
          accessibilityRole="button"
          onPress={handlePress}
          style={styles.action}
        >

          <Text
            style={[
              styles.actionText,
              { color },
            ]}
          >
            {actionLabel}
          </Text>

          <ChevronRight
            size={19}
            color={color}
          />

        </Pressable>

      ) : (

        <View style={styles.statusRow}>

          <Clock
            size={17}
            color="#A4AAA5"
          />

          <Text style={styles.subtitle}>
            In progress
          </Text>

        </View>

      )}

    </Animated.View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 14,
  },

  completedCard: {
    borderColor: '#405332',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  iconBox: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 17,
  },

  xp: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  progressText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  track: {
    height: 7,
    borderRadius: 8,
    backgroundColor: '#343B34',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 8,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  success: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  action: {
    backgroundColor: '#191D1A',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  actionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
});
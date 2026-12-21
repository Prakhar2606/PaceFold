import {
    useEffect,
} from 'react';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import {
    Flame,
    Target,
} from 'lucide-react-native';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import CalorieRing from '@/components/nutrition/CalorieRing';

import type {
    MacroNutrients,
} from '@/types/nutrition';

import type {
    DailyNutritionSummary,
} from '@/types/foodDiary';

interface Props {

  summary: DailyNutritionSummary;

  targets: MacroNutrients | null;
}

interface MacroProps {

  label: string;

  consumed: number;

  target: number;

  color: string;
}

function MacroProgress({

  label,

  consumed,

  target,

  color,

}: MacroProps) {

  const progress = useSharedValue(0);

  const percentage = target > 0

    ? Math.min(
        Math.max(consumed / target, 0),
        1
      )

    : 0;

  useEffect(() => {

    progress.value = withTiming(
      percentage,
      { duration: 650 }
    );

  }, [percentage, progress]);

  const animatedStyle =
    useAnimatedStyle(() => ({

      width: `${progress.value * 100}%`,
    }));

  return (

    <View style={styles.macro}>

      <View style={styles.row}>

        <Text style={styles.macroLabel}>
          {label}
        </Text>

        <Text
          style={[
            styles.macroValue,
            { color },
          ]}
        >

          {consumed}g

          {target > 0
            ? ` / ${target}g`
            : ''}

        </Text>

      </View>

      <View style={styles.track}>

        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: color },
            animatedStyle,
          ]}
        />

      </View>

    </View>
  );
}

export default function NutritionTargetCard({

  summary,

  targets,

}: Props) {

  const calorieTarget =
    targets?.calories ?? 0;

  const difference =
    calorieTarget - summary.totalCalories;

  return (

    <LinearGradient
      colors={[
        '#26391D',
        '#191D1A',
      ]}
      style={styles.card}
    >

      <View style={styles.header}>

        <View style={styles.iconBox}>

          <Flame
            size={25}
            color="#B6F43B"
          />

        </View>

        <View style={{ flex: 1 }}>

          <Text style={styles.eyebrow}>
            DAILY ENERGY
          </Text>

          <Text style={styles.subtitle}>
            Your nutrition overview
          </Text>

        </View>

        <Target
          size={23}
          color="#8A948B"
        />

      </View>

      <View style={styles.ring}>

        <CalorieRing
          consumed={summary.totalCalories}
          target={calorieTarget}
        />

      </View>

      <View style={styles.stats}>

        <View style={styles.stat}>

          <Text style={styles.subtitle}>
            Consumed
          </Text>

          <Text style={styles.statValue}>
            {Math.round(summary.totalCalories)}
          </Text>

          <Text style={styles.subtitle}>
            kcal
          </Text>

        </View>

        <View style={styles.divider} />

        <View style={styles.stat}>

          <Text style={styles.subtitle}>
            {difference < 0 && calorieTarget > 0
              ? 'Above target'
              : 'Remaining'}
          </Text>

          <Text
            style={[
              styles.statValue,
              { color: '#B6F43B' },
            ]}
          >

            {calorieTarget > 0

              ? Math.round(
                  Math.abs(difference)
                )

              : '--'}

          </Text>

          <Text style={styles.subtitle}>
            kcal
          </Text>

        </View>

      </View>

      <View style={styles.horizontalDivider} />

      <Text style={styles.sectionTitle}>
        Macronutrients
      </Text>

      <MacroProgress
        label="Protein"
        consumed={summary.totalProtein}
        target={targets?.protein ?? 0}
        color="#B6F43B"
      />

      <MacroProgress
        label="Carbohydrates"
        consumed={summary.totalCarbohydrates}
        target={targets?.carbohydrates ?? 0}
        color="#F3A85B"
      />

      <MacroProgress
        label="Fat"
        consumed={summary.totalFat}
        target={targets?.fat ?? 0}
        color="#69D9C3"
      />

      <Text style={styles.note}>

        {targets

          ? 'Targets and food values are estimates.'

          : 'Personalized targets are not available yet.'}

      </Text>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({

  card: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 20,
    gap: 16,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#344B26',
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.4,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },

  ring: {
    alignItems: 'center',
  },

  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
  },

  divider: {
    width: 1,
    height: 45,
    backgroundColor: '#405332',
  },

  horizontalDivider: {
    height: 1,
    backgroundColor: '#405332',
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },

  macro: {
    gap: 9,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  macroLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },

  macroValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  track: {
    height: 8,
    borderRadius: 10,
    backgroundColor: '#343B34',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 10,
  },

  note: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 17,
  },
});

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    ChevronRight,
    Target,
    Trophy,
    Zap,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import * as Haptics from 'expo-haptics';

import {
    useMissionStore,
} from '@/store/useMissionStore';

interface Props {

  onPress: () => void;
}

export default function MissionOverview({

  onPress,

}: Props) {

  const dashboard = useMissionStore(
    state => state.dashboard
  );

  const initialized = useMissionStore(
    state => state.initialized
  );

  const allCompleted =

    initialized &&

    dashboard.dailyCompleted ===
      dashboard.dailyTotal;

  return (

    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open missions and challenges"
      onPress={() => {

        void Haptics.selectionAsync()
          .catch(() => {});

        onPress();
      }}
    >

      <LinearGradient
        colors={[
          '#2C4020',
          '#232D20',
          '#191D1A',
        ]}
        style={styles.card}
      >

        <View style={styles.row}>

          <View style={styles.iconBox}>

            {allCompleted ? (

              <CheckCircle2
                size={30}
                color="#B6F43B"
              />

            ) : (

              <Target
                size={30}
                color="#B6F43B"
              />

            )}

          </View>

          <View style={styles.flex}>

            <Text style={styles.eyebrow}>
              BUILD HEALTHY HABITS
            </Text>

            <Text style={styles.title}>
              Daily Missions
            </Text>

          </View>

          <ChevronRight
            size={24}
            color="#B6F43B"
          />

        </View>

        <View style={styles.row}>

          <Text style={styles.progressValue}>

            {initialized

              ? `${dashboard.dailyCompleted} / ${dashboard.dailyTotal}`

              : '-- / --'}

          </Text>

          <Text style={styles.subtitle}>
            missions completed
          </Text>

        </View>

        <View style={styles.track}>

          <View
            style={[
              styles.fill,
              {
                width: `${
                  initialized
                    ? dashboard.dailyPercentage
                    : 0
                }%`,
              },
            ]}
          />

        </View>

        <Text style={styles.subtitle}>

          {!initialized

            ? 'Loading your missions...'

            : allCompleted

              ? 'All daily missions completed. Great work!'

              : 'Small healthy actions create lasting progress.'}

        </Text>

        <View style={styles.divider} />

        <View style={styles.footer}>

          <View style={styles.footerItem}>

            <Trophy
              size={18}
              color="#FACC15"
            />

            <Text style={styles.footerText}>

              {dashboard.weeklyCompleted}
              {' / '}
              {dashboard.weeklyTotal}
              {' weekly'}

            </Text>

          </View>

          <View style={styles.footerItem}>

            <Zap
              size={18}
              color="#B6F43B"
            />

            <Text style={styles.xp}>

              {dashboard.earnedXP} XP earned

            </Text>

          </View>

        </View>

      </LinearGradient>

    </Pressable>
  );
}

const styles = StyleSheet.create({

  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 20,
    gap: 15,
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
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#344B26',
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 1,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  progressValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },

  track: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#405332',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 8,
  },

  divider: {
    height: 1,
    backgroundColor: '#405332',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  footerText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  xp: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
});
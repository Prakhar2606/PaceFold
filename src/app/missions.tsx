import {
    useCallback,
    useEffect,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    Redirect,
    useFocusEffect,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    CalendarDays,
    Clock,
    HeartPulse,
    Info,
    Target,
    Trophy,
    Zap,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import MissionCard from '@/components/gamification/MissionCard';

import {
    useMissionStore,
} from '@/store/useMissionStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import type {
    MissionId,
} from '@/types/mission';

function getTimeRemaining(): string {

  const now = new Date();

  const tomorrow = new Date(now);

  tomorrow.setHours(24, 0, 0, 0);

  const difference = Math.max(
    0,
    tomorrow.getTime() - now.getTime()
  );

  const hours = Math.floor(
    difference / 3600000
  );

  const minutes = Math.floor(
    difference % 3600000 / 60000
  );

  return `${hours}h ${minutes}m`;
}

export default function MissionsScreen() {

  const router = useRouter();

  const dashboard = useMissionStore(
    state => state.dashboard
  );

  const initialized = useMissionStore(
    state => state.initialized
  );

  const refreshMissions = useMissionStore(
    state => state.refreshMissions
  );

  const completeRecovery = useMissionStore(
    state => state.completeRecovery
  );

  const onboardingCompleted = useFitnessStore(
    state => state.onboardingCompleted
  );

  const [hydrated, setHydrated] = useState(
    useFitnessStore.persist.hasHydrated()
  );

  const [timeRemaining, setTimeRemaining] =
    useState(getTimeRemaining());

  useEffect(() => {

    const unsubscribe =
      useFitnessStore.persist.onFinishHydration(
        () => setHydrated(true)
      );

    setHydrated(
      useFitnessStore.persist.hasHydrated()
    );

    return unsubscribe;

  }, []);

  useFocusEffect(

    useCallback(() => {

      refreshMissions();

      setTimeRemaining(
        getTimeRemaining()
      );

      const interval = setInterval(() => {

        setTimeRemaining(
          getTimeRemaining()
        );

        refreshMissions();

      }, 30000);

      return () => clearInterval(interval);

    }, [refreshMissions])
  );

  const handleRecovery = () => {

    Alert.alert(

      'Recovery check-in',

      'Today is your scheduled rest day. Take time to rest, sleep well and move gently if comfortable.',

      [

        {
          text: 'Cancel',
          style: 'cancel',
        },

        {
          text: 'Complete check-in',

          onPress: () => {

            const result = completeRecovery();

            if (result.success) {

              void Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              ).catch(() => {});

            }

            Alert.alert(
              result.success
                ? 'Recovery complete'
                : 'Recovery check-in',

              result.message
            );
          },
        },
      ]
    );
  };

  const getMissionAction = (
    id: MissionId
  ): (() => void) | undefined => {

    switch (id) {

      case 'daily-workout':
      case 'weekly-workout':

        return () =>
          router.navigate('/train');

      case 'daily-meals':
      case 'daily-hydration':
      case 'weekly-nutrition':
      case 'weekly-hydration':

        return () =>
          router.navigate('/food');

      case 'daily-recovery':

        return handleRecovery;

      default:

        return undefined;
    }
  };

  const getActionLabel = (
    id: MissionId
  ): string => {

    switch (id) {

      case 'daily-workout':
      case 'weekly-workout':

        return 'Open training';

      case 'daily-meals':
      case 'weekly-nutrition':

        return 'Track meals';

      case 'daily-hydration':
      case 'weekly-hydration':

        return 'Track hydration';

      case 'daily-recovery':

        return 'Complete recovery check-in';

      default:

        return 'Continue mission';
    }
  };

  if (!hydrated) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

      </View>
    );
  }

  if (!onboardingCompleted) {

    return <Redirect href="/" />;
  }

  if (!initialized) {

    return (

      <SafeAreaView style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.subtitle}>
          Preparing your missions...
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {

            refreshMissions();
          }}
        >

          <Text style={styles.lime}>
            Retry
          </Text>

        </Pressable>

        <Pressable
          onPress={() => {

            if (router.canGoBack()) {

              router.back();

            } else {

              router.replace('/home');
            }
          }}
        >

          <Text style={styles.subtitle}>
            Go back
          </Text>

        </Pressable>

      </SafeAreaView>
    );
  }

  const allCompleted =
    dashboard.dailyCompleted ===
    dashboard.dailyTotal;

  return (

    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <Pressable
          style={styles.backButton}
          accessibilityLabel="Go back"
          onPress={() => {

            if (router.canGoBack()) {

              router.back();

            } else {

              router.replace('/rewards-tab');
            }
          }}
        >

          <ArrowLeft
            size={23}
            color="#F5F7F5"
          />

        </Pressable>

        <Text style={styles.headerTitle}>
          Missions
        </Text>

        <View style={{ flex: 1 }} />

        <Target
          size={26}
          color="#B6F43B"
        />

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <Animated.View
          entering={FadeInDown.duration(350)}
        >

          <LinearGradient
            colors={[
              '#2C4020',
              '#232725',
              '#191D1A',
            ]}
            style={styles.hero}
          >

            <View style={styles.row}>

              <View style={styles.heroIcon}>

                <Target
                  size={35}
                  color="#B6F43B"
                />

              </View>

              <View style={styles.flex}>

                <Text style={styles.eyebrow}>
                  YOUR DAILY PROGRESS
                </Text>

                <Text style={styles.heroTitle}>
                  Small steps.
                  {'\n'}Big progress.
                </Text>

              </View>

            </View>

            <Text style={styles.bigValue}>

              {dashboard.dailyCompleted}

              <Text style={styles.totalValue}>

                {' / '}
                {dashboard.dailyTotal}

              </Text>

            </Text>

            <Text style={styles.subtitle}>
              Daily missions completed
            </Text>

            <View style={styles.track}>

              <View
                style={[
                  styles.fill,
                  {
                    width:
                      `${dashboard.dailyPercentage}%`,
                  },
                ]}
              />

            </View>

            <Text style={styles.subtitle}>

              {allCompleted

                ? 'All daily missions completed. Enjoy your recovery!'

                : 'Build consistency at your own pace.'}

            </Text>

            <View style={styles.divider} />

            <View style={styles.row}>

              <Clock
                size={18}
                color="#A4AAA5"
              />

              <Text style={styles.subtitle}>
                Daily reset in {timeRemaining}
              </Text>

            </View>

          </LinearGradient>

        </Animated.View>

        <View style={styles.statsRow}>

          <View style={styles.statCard}>

            <Zap
              size={24}
              color="#B6F43B"
            />

            <Text style={styles.statValue}>
              {dashboard.earnedXP}
            </Text>

            <Text style={styles.subtitle}>
              Mission XP earned
            </Text>

          </View>

          <View style={styles.statCard}>

            <Trophy
              size={24}
              color="#FACC15"
            />

            <Text style={styles.statValue}>

              {dashboard.weeklyCompleted}
              {' / '}
              {dashboard.weeklyTotal}

            </Text>

            <Text style={styles.subtitle}>
              Weekly challenges
            </Text>

          </View>

        </View>

        {dashboard.isRestDay && (

          <View style={styles.recoveryCard}>

            <HeartPulse
              size={26}
              color="#69D9C3"
            />

            <View style={styles.flex}>

              <Text style={styles.cardTitle}>
                Today is a recovery day
              </Text>

              <Text style={styles.subtitle}>
                Rest is part of your training plan.
                Your recovery check-in can maintain
                your streak.
              </Text>

            </View>

          </View>

        )}

        <Text style={styles.sectionTitle}>
          Daily Missions
        </Text>

        {dashboard.dailyMissions.map(
          (item, index) => (

            <MissionCard
              key={item.eventId}
              item={item}
              index={index}
              onPress={
                getMissionAction(item.mission.id)
              }
              actionLabel={
                getActionLabel(item.mission.id)
              }
            />
          )
        )}

        <View style={styles.weekHeader}>

          <Text style={styles.sectionTitle}>
            Weekly Challenges
          </Text>

          <CalendarDays
            size={23}
            color="#FACC15"
          />

        </View>

        <Text style={styles.subtitle}>

          {new Date(
            `${dashboard.weekStart}T12:00:00`
          ).toLocaleDateString('en-IN', {

            day: 'numeric',

            month: 'short',

          })}

          {' – '}

          {new Date(
            `${dashboard.weekEnd}T12:00:00`
          ).toLocaleDateString('en-IN', {

            day: 'numeric',

            month: 'short',

          })}

        </Text>

        {dashboard.weeklyMissions.map(
          (item, index) => (

            <MissionCard
              key={item.eventId}
              item={item}
              index={index}
              onPress={
                getMissionAction(item.mission.id)
              }
              actionLabel={
                getActionLabel(item.mission.id)
              }
            />
          )
        )}

        <View style={styles.infoCard}>

          <Info
            size={23}
            color="#69D9C3"
          />

          <View style={styles.flex}>

            <Text style={styles.cardTitle}>
              Rewards happen automatically
            </Text>

            <Text style={styles.subtitle}>
              Complete a mission and your bonus XP
              will be added automatically. Each
              mission can only be rewarded once
              per applicable period.
            </Text>

          </View>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },

  retryButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#344B26',
  },

  lime: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },

  hero: {
    borderRadius: 26,
    padding: 22,
    borderWidth: 1,
    borderColor: '#405332',
    gap: 14,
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

  heroIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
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

  heroTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  bigValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 54,
  },

  totalValue: {
    color: '#A4AAA5',
    fontSize: 30,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  track: {
    height: 9,
    borderRadius: 10,
    backgroundColor: '#405332',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 10,
  },

  divider: {
    height: 1,
    backgroundColor: '#405332',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    padding: 17,
    borderRadius: 20,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    gap: 8,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 29,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  cardTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  recoveryCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
  },

  infoCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
  },
});
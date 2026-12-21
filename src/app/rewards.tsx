import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    ActivityIndicator,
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
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    Award,
    CheckCircle2,
    Droplets,
    Dumbbell,
    HeartPulse,
    Lock,
    Target,
    Trophy,
    Utensils,
    Zap,
} from 'lucide-react-native';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import LevelCard from '@/components/gamification/LevelCard';

import {
    GamificationEngine,
} from '@/engines/GamificationEngine';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import type {
    RewardType,
} from '@/types/gamification';

const REWARD_ICONS = {

  workout: Dumbbell,

  'partial-workout': Dumbbell,

  meal: Utensils,

  hydration: Droplets,

  recovery: HeartPulse,

  challenge: Target,

  achievement: Award,
};

const RANKS = [

  { level: 1, name: 'Rookie' },

  { level: 3, name: 'Explorer' },

  { level: 5, name: 'Challenger' },

  { level: 7, name: 'Fitness Warrior' },

  { level: 10, name: 'PaceFold Elite' },

  { level: 15, name: 'Champion' },

  { level: 20, name: 'Fitness Master' },

  { level: 30, name: 'Grandmaster' },

  { level: 50, name: 'PaceFold Legend' },
];

function getRewardColor(
  type: RewardType
): string {

  switch (type) {

    case 'hydration':
      return '#69D9C3';

    case 'meal':
      return '#F3A85B';

    case 'achievement':
      return '#A99BE8';

    default:
      return '#B6F43B';
  }
}

export default function RewardsScreen() {

  const router = useRouter();

  const transactions =
    useGamificationStore(
      state => state.transactions
    );

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const [hydrated, setHydrated] =
    useState(false);

  const [visibleCount, setVisibleCount] =
    useState(15);

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(

        useGamificationStore.persist
          .hasHydrated() &&

        useFitnessStore.persist
          .hasHydrated()
      );
    };

    const unsubscribeGame =
      useGamificationStore.persist
        .onFinishHydration(checkHydration);

    const unsubscribeFitness =
      useFitnessStore.persist
        .onFinishHydration(checkHydration);

    checkHydration();

    return () => {

      unsubscribeGame();

      unsubscribeFitness();
    };

  }, []);

  const engine = useMemo(() => {

    return new GamificationEngine(
      transactions
    );

  }, [transactions]);

  const stats = engine.getLevelProgress();

  const today =
    GamificationEngine.getLocalDate();

  const dailyXP =
    engine.getDailyXP(today);

  const sortedTransactions = useMemo(() => {

    return [...transactions].sort(

      (a, b) =>

        new Date(b.createdAt).getTime() -

        new Date(a.createdAt).getTime()
    );

  }, [transactions]);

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

  return (

    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <Pressable
          style={styles.backButton}
          onPress={() => {

            if (router.canGoBack()) {

              router.back();

            } else {

              router.replace('/home');
            }
          }}
          accessibilityLabel="Go back"
        >

          <ArrowLeft
            size={24}
            color="#F5F7F5"
          />

        </Pressable>

        <Text style={styles.headerTitle}>
          Rewards
        </Text>

        <View style={{ flex: 1 }} />

        <Trophy
          size={25}
          color="#B6F43B"
        />

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <Animated.View
          entering={FadeInDown.duration(350)}
          style={styles.headingBox}
        >

          <Text style={styles.eyebrow}>
            BUILT BY CONSISTENCY
          </Text>

          <Text style={styles.heading}>
            Earn your evolution.
          </Text>

          <Text style={styles.subtitle}>
            Every small step counts.
          </Text>

        </Animated.View>

        <LevelCard />

        <View style={styles.statsRow}>

          <View style={styles.statCard}>

            <Zap
              size={25}
              color="#B6F43B"
            />

            <Text style={styles.statValue}>
              {dailyXP} XP
            </Text>

            <Text style={styles.subtitle}>
              Earned today
            </Text>

          </View>

          <View style={styles.statCard}>

            <Award
              size={25}
              color="#69D9C3"
            />

            <Text style={styles.statValue}>
              {transactions.length}
            </Text>

            <Text style={styles.subtitle}>
              Total rewards
            </Text>

          </View>

        </View>

        <Text style={styles.sectionTitle}>
          Rank progression
        </Text>

        <View style={styles.rankCard}>

          {RANKS.map(rank => {

            const unlocked =
              stats.level >= rank.level;

            return (

              <View
                key={rank.level}
                style={styles.rankRow}
              >

                <View
                  style={[
                    styles.rankIcon,

                    unlocked && {
                      backgroundColor: '#26391D',
                    },
                  ]}
                >

                  {unlocked ? (

                    <Trophy
                      size={22}
                      color="#B6F43B"
                    />

                  ) : (

                    <Lock
                      size={20}
                      color="#8A948B"
                    />
                  )}

                </View>

                <View style={styles.flex}>

                  <Text style={styles.rankName}>
                    {rank.name}
                  </Text>

                  <Text style={styles.subtitle}>
                    Level {rank.level}
                    {' · '}
                    {GamificationEngine
                      .getXPForLevel(rank.level)
                      .toLocaleString()} XP
                  </Text>

                </View>

                {unlocked && (

                  <CheckCircle2
                    size={21}
                    color="#B6F43B"
                  />
                )}

              </View>
            );
          })}

        </View>

        <Text style={styles.sectionTitle}>
          Recent rewards
        </Text>

        {sortedTransactions.length === 0 ? (

          <View style={styles.empty}>

            <Trophy
              size={40}
              color="#B6F43B"
            />

            <Text style={styles.rankName}>
              Your journey starts here
            </Text>

            <Text style={styles.subtitle}>
              Complete a workout, log a meal
              or track your hydration to
              earn your first XP.
            </Text>

          </View>

        ) : (

          sortedTransactions

            .slice(0, visibleCount)

            .map(transaction => {

              const Icon =
                REWARD_ICONS[transaction.type];

              const color =
                getRewardColor(transaction.type);

              return (

                <View
                  key={transaction.id}
                  style={styles.transaction}
                >

                  <View style={styles.rankIcon}>

                    <Icon
                      size={23}
                      color={color}
                    />

                  </View>

                  <View style={styles.flex}>

                    <Text style={styles.rankName}>
                      {transaction.title}
                    </Text>

                    <Text style={styles.subtitle}>

                      {transaction.date === today

                        ? 'Today'

                        : transaction.date}

                    </Text>

                  </View>

                  <Text style={styles.xpValue}>
                    +{transaction.xp} XP
                  </Text>

                </View>
              );
            })
        )}

        {visibleCount <
          sortedTransactions.length && (

          <Pressable
            style={styles.loadMore}
            onPress={() =>
              setVisibleCount(
                count => count + 15
              )
            }
          >

            <Text style={styles.xpValue}>
              Load more rewards
            </Text>

          </Pressable>
        )}

        <View style={styles.infoCard}>

          <HeartPulse
            size={24}
            color="#69D9C3"
          />

          <View style={styles.flex}>

            <Text style={styles.rankName}>
              Progress, not pressure.
            </Text>

            <Text style={styles.subtitle}>
              Rest and recovery matter.
              You don't need to exercise
              every day to make progress.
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
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
  },

  content: {
    padding: 20,
    gap: 17,
    paddingBottom: 35,
  },

  headingBox: {
    gap: 7,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.4,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 34,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 18,
    gap: 9,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
    marginTop: 6,
  },

  rankCard: {
    backgroundColor: '#232725',
    borderRadius: 22,
    padding: 16,
    gap: 15,
  },

  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  rankIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  rankName: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  transaction: {
    backgroundColor: '#232725',
    borderRadius: 18,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  xpValue: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  empty: {
    backgroundColor: '#232725',
    borderRadius: 22,
    padding: 25,
    alignItems: 'center',
    gap: 12,
  },

  loadMore: {
    padding: 15,
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 15,
  },

  infoCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 17,
    flexDirection: 'row',
    gap: 12,
  },
});
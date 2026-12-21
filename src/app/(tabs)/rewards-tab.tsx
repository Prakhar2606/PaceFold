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
    ChevronRight,
    HeartPulse,
    Medal,
    Trophy,
    Zap,
} from 'lucide-react-native';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import LevelCard from '@/components/gamification/LevelCard';

import MissionOverview from '@/components/gamification/MissionOverview';

import StreakCard from '@/components/gamification/StreakCard';

import {
    AchievementEngine,
} from '@/engines/AchievementEngine';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

export default function RewardsTab() {

  const router = useRouter();

  const transactions = useGamificationStore(
    state => state.transactions
  );

  const records = useHistoryStore(
    state => state.records
  );

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const [hydrated, setHydrated] =
    useState(false);

  useEffect(() => {

    const check = () => {

      setHydrated(

        useGamificationStore.persist.hasHydrated() &&

        useFitnessStore.persist.hasHydrated()
      );
    };

    const unsubscribeGame =
      useGamificationStore.persist
        .onFinishHydration(check);

    const unsubscribeFitness =
      useFitnessStore.persist
        .onFinishHydration(check);

    check();

    return () => {

      unsubscribeGame();

      unsubscribeFitness();
    };

  }, []);

  const engine = useMemo(() =>

    new AchievementEngine(
      records,
      transactions
    ),

    [records, transactions]
  );

  const achievements =
    engine.getProgress();

  const unlocked =
    achievements.filter(
      item => item.unlocked
    );

  const percentage = achievements.length > 0

    ? Math.round(

        unlocked.length /
          achievements.length * 100
      )

    : 0;

  const recent = [...unlocked]

    .sort(
      (a, b) =>

        new Date(b.unlockedAt ?? 0).getTime() -

        new Date(a.unlockedAt ?? 0).getTime()
    )

    .slice(0, 3);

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

    <SafeAreaView
      edges={['top']}
      style={styles.container}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <View style={styles.header}>

          <Text style={styles.brand}>

            pace<Text style={styles.lime}>
              fold.
            </Text>

          </Text>

          <Trophy
            size={27}
            color="#B6F43B"
          />

        </View>

        <Animated.View
          entering={FadeInDown.duration(350)}
          style={{ gap: 6 }}
        >

          <Text style={styles.eyebrow}>
            BUILT BY CONSISTENCY
          </Text>

          <Text style={styles.heading}>
            Rewards Hub
          </Text>

          <Text style={styles.subtitle}>
            Every small step deserves recognition.
          </Text>

        </Animated.View>

        <LevelCard
          onPress={() => router.push('/rewards')}
        />

        <StreakCard
          onPress={() => router.push('/streaks')}
        />

        <MissionOverview
          onPress={() => router.push('/missions')}
        />

        <Pressable
          style={styles.card}
          onPress={() =>
            router.push('/achievements')
          }
        >

          <View style={styles.row}>

            <View style={styles.goldIcon}>

              <Trophy
                size={28}
                color="#FACC15"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.title}>
                Achievements
              </Text>

              <Text style={styles.subtitle}>

                {unlocked.length} of
                {' '}
                {achievements.length}
                {' '}trophies unlocked

              </Text>

            </View>

            <ChevronRight
              size={22}
              color="#B6F43B"
            />

          </View>

          <View style={styles.track}>

            <View
              style={[
                styles.fill,
                {
                  width: `${percentage}%`,
                },
              ]}
            />

          </View>

          <Text style={styles.smallLime}>

            +{engine.getAchievementXP()}
            {' '}achievement XP earned

          </Text>

        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => router.push('/rewards')}
        >

          <View style={styles.row}>

            <View style={styles.greenIcon}>

              <Zap
                size={28}
                color="#B6F43B"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.title}>
                XP & Rank History
              </Text>

              <Text style={styles.subtitle}>
                Explore your fitness evolution
              </Text>

            </View>

            <ChevronRight
              size={22}
              color="#B6F43B"
            />

          </View>

        </Pressable>

        <Text style={styles.sectionTitle}>
          Recently unlocked
        </Text>

        {recent.length === 0 ? (

          <View style={styles.card}>

            <Text style={styles.subtitle}>
              Complete your first activity
              to start collecting achievements.
            </Text>

          </View>

        ) : (

          recent.map(item => (

            <Pressable
              key={item.achievement.id}
              style={styles.card}
              onPress={() =>
                router.push('/achievements')
              }
            >

              <View style={styles.row}>

                <Medal
                  size={28}
                  color="#FACC15"
                />

                <View style={styles.flex}>

                  <Text style={styles.title}>

                    {item.achievement.name}

                  </Text>

                  <Text style={styles.subtitle}>

                    {item.achievement.tier.toUpperCase()}

                  </Text>

                </View>

                <Text style={styles.smallLime}>

                  +{item.achievement.xp} XP

                </Text>

              </View>

            </Pressable>
          ))
        )}

        <View style={styles.infoCard}>

          <HeartPulse
            size={24}
            color="#69D9C3"
          />

          <View style={styles.flex}>

            <Text style={styles.title}>
              Your pace. Your progress.
            </Text>

            <Text style={styles.subtitle}>
              Build sustainable habits.
              Recovery is part of your journey.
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

  content: {
    padding: 20,
    paddingBottom: 30,
    gap: 18,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brand: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
  },

  lime: {
    color: '#B6F43B',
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
    lineHeight: 19,
  },

  card: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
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

  goldIcon: {
    width: 52,
    height: 52,
    backgroundColor: '#403820',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  greenIcon: {
    width: 52,
    height: 52,
    backgroundColor: '#26391D',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  track: {
    height: 8,
    backgroundColor: '#343B34',
    borderRadius: 10,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 10,
  },

  smallLime: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  infoCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
  },
});
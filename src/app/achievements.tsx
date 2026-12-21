import {
    useEffect,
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
    Trophy,
} from 'lucide-react-native';

import AchievementCollection from '@/components/gamification/AchievementCollection';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

export default function AchievementsScreen() {

  const router = useRouter();

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const [hydrated, setHydrated] =
    useState(false);

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(

        useGamificationStore.persist.hasHydrated() &&

        useFitnessStore.persist.hasHydrated()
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
          accessibilityLabel="Go back"
          onPress={() => {

            if (router.canGoBack()) {

              router.back();

            } else {

              router.replace('/home');
            }
          }}
        >

          <ArrowLeft
            size={24}
            color="#F5F7F5"
          />

        </Pressable>

        <Text style={styles.headerTitle}>
          Achievements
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

        <Text style={styles.eyebrow}>
          EVERY MILESTONE MATTERS
        </Text>

        <Text style={styles.heading}>
          Earn your legacy.
        </Text>

        <Text style={styles.subtitle}>
          Celebrate the habits that make you stronger.
        </Text>

        <AchievementCollection />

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
    justifyContent: 'center',
    alignItems: 'center',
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
    paddingBottom: 35,
    gap: 14,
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
    fontSize: 13,
    lineHeight: 20,
  },
});
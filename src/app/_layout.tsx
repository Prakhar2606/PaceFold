import {
  useEffect,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Stack,
  useRouter,
} from 'expo-router';

import {
  StatusBar,
} from 'expo-status-bar';

import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';

import {
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';

import {
  Trophy,
  X,
  Zap,
} from 'lucide-react-native';

import Animated, {
  FadeInDown,
  FadeOutUp,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import HistoryBootstrap from '@/components/progress/HistoryBootstrap';

import GamificationBootstrap from '@/components/gamification/GamificationBootstrap';

import {
  useGamificationStore,
} from '@/store/useGamificationStore';

function RewardNotification() {

  const router = useRouter();

  const insets = useSafeAreaInsets();

  const lastReward =
    useGamificationStore(
      state => state.lastReward
    );

  const pendingLevelUp =
    useGamificationStore(
      state => state.pendingLevelUp
    );

  const dismissReward =
    useGamificationStore(
      state => state.dismissReward
    );

  const dismissLevelUp =
    useGamificationStore(
      state => state.dismissLevelUp
    );

  useEffect(() => {

    if (!lastReward && !pendingLevelUp) {
      return;
    }

    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    ).catch(() => {});

    const timer = setTimeout(() => {

      dismissReward();

      dismissLevelUp();

    }, pendingLevelUp ? 5000 : 3000);

    return () => clearTimeout(timer);

  }, [
    lastReward,
    pendingLevelUp,
    dismissReward,
    dismissLevelUp,
  ]);

  if (!lastReward && !pendingLevelUp) {

    return null;
  }

  const openRewards = () => {

    dismissReward();

    dismissLevelUp();

    router.push('/rewards');
  };

  return (

    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutUp.duration(250)}
      style={[
        styles.notification,
        {
          top: insets.top + 10,
        },
      ]}
    >

      <Pressable
        style={styles.notificationContent}
        onPress={openRewards}
      >

        <View style={styles.rewardIcon}>

          {pendingLevelUp ? (

            <Trophy
              size={25}
              color="#B6F43B"
            />

          ) : (

            <Zap
              size={25}
              color="#B6F43B"
              fill="#B6F43B"
            />
          )}

        </View>

        <View style={{ flex: 1 }}>

          <Text style={styles.rewardTitle}>

            {pendingLevelUp

              ? `Level ${pendingLevelUp} unlocked!`

              : `+${lastReward?.xp ?? 0} XP earned!`}

          </Text>

          <Text style={styles.rewardSubtitle}>

            {pendingLevelUp

              ? 'Your consistency is paying off.'

              : lastReward?.title}

          </Text>

        </View>

      </Pressable>

      <Pressable
        style={styles.closeButton}
        onPress={() => {

          dismissReward();

          dismissLevelUp();
        }}
        accessibilityLabel="Dismiss reward"
      >

        <X
          size={19}
          color="#A4AAA5"
        />

      </Pressable>

    </Animated.View>
  );
}

export default function RootLayout() {

  const [fontsLoaded, fontError] =
    useFonts({

      Inter_400Regular,

      Inter_500Medium,

      Inter_600SemiBold,

      Inter_700Bold,

      SpaceGrotesk_700Bold,
    });

  if (fontError) {

    throw fontError;
  }

  if (!fontsLoaded) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

      </View>
    );
  }

  return (

    <GestureHandlerRootView
      style={{ flex: 1 }}
    >

      <StatusBar style="light" />

      <HistoryBootstrap />

      <GamificationBootstrap />

      <Stack
        screenOptions={{

          headerShown: false,

          animation: 'fade',

          contentStyle: {
            backgroundColor: '#101211',
          },
        }}
      >

        <Stack.Screen
          name="index"
          options={{
            animation: 'fade',
          }}
        />

        <Stack.Screen
          name="onboarding"
          options={{
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="dashboard"
          options={{
            animation: 'none',
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="(tabs)"
          options={{
            animation: 'fade',
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="exercise-library"
          options={{
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="workout-player"
          options={{
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="food-search"
          options={{
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="rewards"
          options={{
            animation: 'slide_from_right',
          }}
        />

      </Stack>

      <RewardNotification />

    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
  },

  notification: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 999,
    elevation: 15,
    backgroundColor: '#26391D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#527D13',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  notificationContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  rewardIcon: {
    width: 47,
    height: 47,
    backgroundColor: '#344B26',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rewardTitle: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  rewardSubtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    marginTop: 5,
  },

  closeButton: {
    width: 32,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
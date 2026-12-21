import { useEffect } from 'react';

import { Tabs } from 'expo-router';

import {
  Platform,
  StyleSheet,
  View,
} from 'react-native';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import {
  ChartNoAxesCombined,
  Dumbbell,
  House,
  UserRound,
  Utensils,
} from 'lucide-react-native';

import type {
  LucideIcon,
} from 'lucide-react-native';

// ==============================
// GAMIFICATION BOOTSTRAPS
// ==============================

import AchievementBootstrap from '@/components/gamification/AchievementBootstrap';

import MissionBootstrap from '@/components/gamification/MissionBootstrap';

import StreakBootstrap from '@/components/gamification/StreakBootstrap';

// ==============================
// NAVIGATION THEME
// ==============================

const NAV_COLORS = {
  background: '#101211',
  surface: '#191D1A',
  border: '#343B34',
  active: '#B6F43B',
  inactive: '#8A948B',
  activeIcon: '#101211',
};

// ==============================
// PREMIUM TAB ICON PROPS
// ==============================

interface PremiumTabIconProps {
  icon: LucideIcon;
  focused: boolean;
}

// ==============================
// ANIMATED TAB ICON
// ==============================

function PremiumTabIcon({
  icon: Icon,
  focused,
}: PremiumTabIconProps) {

  const progress = useSharedValue(
    focused ? 1 : 0
  );

  // Animate when selected tab changes.

  useEffect(() => {

    progress.value = withTiming(
      focused ? 1 : 0,
      {
        duration: 220,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }
    );

  }, [focused, progress]);

  // ==============================
  // ANIMATED ICON CONTAINER
  // ==============================

  const containerStyle = useAnimatedStyle(
    () => ({

      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [
          NAV_COLORS.surface,
          NAV_COLORS.active,
        ]
      ),

      transform: [
        {
          scale: interpolate(
            progress.value,
            [0, 1],
            [0.94, 1]
          ),
        },
      ],

    })
  );

  // ==============================
  // ANIMATED ICON MOVEMENT
  // ==============================

  const iconStyle = useAnimatedStyle(
    () => ({

      transform: [
        {
          translateY: interpolate(
            progress.value,
            [0, 1],
            [1, 0]
          ),
        },
        {
          scale: interpolate(
            progress.value,
            [0, 1],
            [0.95, 1.05]
          ),
        },
      ],

    })
  );

  // ==============================
  // ACTIVE INDICATOR
  // ==============================

  const indicatorStyle = useAnimatedStyle(
    () => ({

      opacity: progress.value,

      transform: [
        {
          scaleX: interpolate(
            progress.value,
            [0, 1],
            [0.3, 1]
          ),
        },
      ],

    })
  );

  // ==============================
  // RENDER ICON
  // ==============================

  return (

    <View style={styles.iconWrapper}>

      <Animated.View
        style={[
          styles.iconContainer,
          containerStyle,
        ]}
      >

        <Animated.View style={iconStyle}>

          <Icon

            size={22}

            color={
              focused
                ? NAV_COLORS.activeIcon
                : NAV_COLORS.inactive
            }

            strokeWidth={
              focused ? 2.5 : 1.8
            }

          />

        </Animated.View>

      </Animated.View>

      <Animated.View
        style={[
          styles.activeIndicator,
          indicatorStyle,
        ]}
      />

    </View>

  );
}

// ==============================
// HAPTIC FEEDBACK
// ==============================

function playTabHaptic() {

  if (Platform.OS === 'web') {
    return;
  }

  void Haptics.selectionAsync()
    .catch(() => {});

}

// ==============================
// MAIN TABS LAYOUT
// ==============================

export default function TabsLayout() {

  const insets = useSafeAreaInsets();

  const bottomSpacing = Math.max(
    insets.bottom,
    10
  );

  return (

    <>

      {/* ========================== */}
      {/* BACKGROUND GAMIFICATION    */}
      {/* ========================== */}

      <AchievementBootstrap />

      <MissionBootstrap />

      <StreakBootstrap />

      {/* ========================== */}
      {/* MAIN NAVIGATION            */}
      {/* ========================== */}

      <Tabs

        screenOptions={{

          headerShown: false,

          tabBarActiveTintColor:
            NAV_COLORS.active,

          tabBarInactiveTintColor:
            NAV_COLORS.inactive,

          tabBarShowLabel: true,

          tabBarLabelPosition:
            'below-icon',

          tabBarHideOnKeyboard: true,

          // ========================
          // TAB BAR STYLING
          // ========================

          tabBarStyle: {

            ...styles.tabBar,

            height:
              76 + bottomSpacing,

            paddingBottom:
              bottomSpacing,

          },

          tabBarItemStyle:
            styles.tabItem,

          tabBarLabelStyle:
            styles.label,

          tabBarIconStyle:
            styles.tabIcon,

          // ========================
          // SCREEN BACKGROUND
          // ========================

          sceneStyle: {
            backgroundColor:
              NAV_COLORS.background,
          },

        }}

        // ==========================
        // GLOBAL TAB PRESS EVENT
        // ==========================

        screenListeners={({
          navigation,
        }) => ({

          tabPress: () => {

            if (!navigation.isFocused()) {
              playTabHaptic();
            }

          },

        })}

      >

        {/* ======================== */}
        {/* HOME TAB                 */}
        {/* ======================== */}

        <Tabs.Screen

          name="home"

          options={{

            title: 'Home',

            tabBarAccessibilityLabel:
              'Home tab',

            tabBarIcon: ({ focused }) => (

              <PremiumTabIcon
                icon={House}
                focused={focused}
              />

            ),

          }}

        />

        {/* ======================== */}
        {/* TRAIN TAB                */}
        {/* ======================== */}

        <Tabs.Screen

          name="train"

          options={{

            title: 'Train',

            tabBarAccessibilityLabel:
              'Training tab',

            tabBarIcon: ({ focused }) => (

              <PremiumTabIcon
                icon={Dumbbell}
                focused={focused}
              />

            ),

          }}

        />

        {/* ======================== */}
        {/* FOOD TAB                 */}
        {/* ======================== */}

        <Tabs.Screen

          name="food"

          options={{

            title: 'Food',

            tabBarAccessibilityLabel:
              'Nutrition tab',

            tabBarIcon: ({ focused }) => (

              <PremiumTabIcon
                icon={Utensils}
                focused={focused}
              />

            ),

          }}

        />

        {/* ======================== */}
        {/* PROGRESS TAB             */}
        {/* ======================== */}

        <Tabs.Screen

          name="progress"

          options={{

            title: 'Progress',

            tabBarAccessibilityLabel:
              'Fitness progress tab',

            tabBarIcon: ({ focused }) => (

              <PremiumTabIcon
                icon={ChartNoAxesCombined}
                focused={focused}
              />

            ),

          }}

        />

        {/* ======================== */}
        {/* PROFILE TAB              */}
        {/* ======================== */}

        <Tabs.Screen

          name="profile"

          options={{

            title: 'Profile',

            tabBarAccessibilityLabel:
              'Profile tab',

            tabBarIcon: ({ focused }) => (

              <PremiumTabIcon
                icon={UserRound}
                focused={focused}
              />

            ),

          }}

        />

        {/* ======================== */}
        {/* HIDDEN REWARDS HUB       */}
        {/* ======================== */}

        <Tabs.Screen

          name="rewards-tab"

          options={{

            title: 'Rewards',

            // Hide from bottom navigation.
            // Existing routes remain accessible.

            href: null,

          }}

        />

      </Tabs>

    </>

  );
}

// ==============================
// STYLES
// ==============================

const styles = StyleSheet.create({

  // ==============================
  // MAIN NAVIGATION BAR
  // ==============================

  tabBar: {

    backgroundColor:
      NAV_COLORS.surface,

    borderTopColor:
      NAV_COLORS.border,

    borderTopWidth: 1,

    borderTopLeftRadius: 26,

    borderTopRightRadius: 26,

    paddingTop: 8,

    paddingHorizontal: 6,

    elevation: 12,

    shadowColor: '#000000',

    shadowOffset: {
      width: 0,
      height: -4,
    },

    shadowOpacity: 0.15,

    shadowRadius: 12,

  },

  // ==============================
  // INDIVIDUAL TAB
  // ==============================

  tabItem: {

    flex: 1,

    paddingTop: 2,

    paddingBottom: 2,

  },

  // ==============================
  // TAB ICON AREA
  // ==============================

  tabIcon: {

    width: 56,

    height: 45,

  },

  // ==============================
  // TAB LABEL
  // ==============================

  label: {

    fontFamily:
      'Inter_600SemiBold',

    fontSize: 10,

    marginTop: 3,

  },

  // ==============================
  // ICON WRAPPER
  // ==============================

  iconWrapper: {

    width: 56,

    height: 45,

    alignItems: 'center',

    justifyContent: 'center',

    gap: 4,

  },

  // ==============================
  // ACTIVE ICON BACKGROUND
  // ==============================

  iconContainer: {

    width: 48,

    height: 36,

    borderRadius: 13,

    alignItems: 'center',

    justifyContent: 'center',

  },

  // ==============================
  // ACTIVE TAB INDICATOR
  // ==============================

  activeIndicator: {

    width: 12,

    height: 3,

    borderRadius: 10,

    backgroundColor:
      NAV_COLORS.active,

  },

});
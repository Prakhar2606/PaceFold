

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFitnessStore } from '@/store/useFitnessStore';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Activity,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react-native';

import AppButton from '../components/common/AppButton';
import BrandLogo from '../components/common/BrandLogo';

export default function WelcomeScreen() {
  const router = useRouter();

const onboardingCompleted = useFitnessStore(
  (state) => state.onboardingCompleted
);

const [hydrated, setHydrated] = useState(
  useFitnessStore.persist.hasHydrated()
);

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

useEffect(() => {
  if (hydrated && onboardingCompleted) {
    router.replace('./dashboard');
  }
}, [hydrated, onboardingCompleted, router]);

if (!hydrated || onboardingCompleted) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#101211',
      }}
    />
  );
}

  return (
    <LinearGradient
      colors={['#1C2818', '#101211', '#101211']}
      locations={[0, 0.48, 1]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Brand */}

          <Animated.View
            entering={FadeIn.duration(700)}
            style={styles.header}
          >
            <BrandLogo size={55} />

            <View style={styles.badge}>
              <Sparkles size={13} color="#B6F43B" />

              <Text style={styles.badgeText}>
                AI POWERED FITNESS
              </Text>
            </View>
          </Animated.View>

          {/* Hero Graphic */}

          <Animated.View
            entering={FadeIn.duration(1000)}
            style={styles.hero}
          >
            <View style={styles.outerRing}>
              <View style={styles.middleRing}>
                <View style={styles.innerRing}>
                  <LinearGradient
                    colors={['#D3FF78', '#91CC26']}
                    style={styles.heroCenter}
                  >
                    <Activity
                      size={68}
                      color="#101211"
                      strokeWidth={2.2}
                    />
                  </LinearGradient>
                </View>
              </View>
            </View>

            <View style={styles.floatingLeft}>
              <Zap size={24} color="#B6F43B" />
            </View>

            <View style={styles.floatingRight}>
              <Target size={24} color="#69D9C3" />
            </View>
          </Animated.View>

          {/* Headline */}

          <Animated.View
            entering={FadeInDown.delay(200).duration(700)}
            style={styles.textSection}
          >
            <Text style={styles.eyebrow}>
              THE FUTURE OF FITNESS
            </Text>

            <Text style={styles.heading}>
              Your goals.{'\n'}
              Your pace.{'\n'}

              <Text style={styles.accent}>
                Your evolution.
              </Text>
            </Text>

            <Text style={styles.description}>
              An intelligent fitness companion that
              adapts to your life, not the other
              way around.
            </Text>
          </Animated.View>

          {/* CTA */}

          <Animated.View
            entering={FadeInUp.delay(400).duration(700)}
            style={styles.footer}
          >
            <AppButton
              title="Get started"
              onPress={() => router.push('./onboarding')}
            />

            <Text style={styles.footerText}>
              YOUR FITNESS. ON AUTOPILOT.
            </Text>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 20,
    paddingBottom: 24,
  },

  header: {
    alignItems: 'center',
    gap: 14,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 30,
    backgroundColor: '#202C19',
    borderWidth: 1,
    borderColor: '#384D25',
  },

  badgeText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#B6F43B',
    fontSize: 10,
    letterSpacing: 1.2,
  },

  hero: {
    height: 285,
    alignItems: 'center',
    justifyContent: 'center',
  },

  outerRing: {
    width: 248,
    height: 248,
    borderRadius: 124,
    borderWidth: 1,
    borderColor: '#35452C',
    alignItems: 'center',
    justifyContent: 'center',
  },

  middleRing: {
    width: 202,
    height: 202,
    borderRadius: 101,
    borderWidth: 2,
    borderColor: '#536D36',
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerRing: {
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 1,
    borderColor: '#779D45',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroCenter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    shadowColor: '#B6F43B',
    shadowOpacity: 0.4,
    shadowRadius: 25,
    shadowOffset: {
      width: 0,
      height: 0,
    },
  },

  floatingLeft: {
    position: 'absolute',
    left: '8%',
    top: 58,
    backgroundColor: '#232E1D',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#405332',
  },

  floatingRight: {
    position: 'absolute',
    right: '8%',
    bottom: 42,
    backgroundColor: '#1D302C',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#34584F',
  },

  textSection: {
    gap: 12,
  },

  eyebrow: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    color: '#B6F43B',
    letterSpacing: 2,
  },

  heading: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: '#F5F7F5',
    fontSize: 43,
    lineHeight: 48,
    letterSpacing: -2,
  },

  accent: {
    color: '#B6F43B',
  },

  description: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#A4AAA5',
    lineHeight: 24,
  },

  footer: {
    marginTop: 'auto',
    paddingTop: 30,
    gap: 18,
  },

  footerText: {
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: '#8A948B',
    letterSpacing: 2,
  },
});

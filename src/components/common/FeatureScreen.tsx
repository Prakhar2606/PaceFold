

import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { LucideIcon } from 'lucide-react-native';

interface FeatureScreenProps {
  title: string;
  description: string;
  icon: LucideIcon;
  features: string[];
}

export default function FeatureScreen({
  title,
  description,
  icon: Icon,
  features,
}: FeatureScreenProps) {
  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
      >
        <Text style={styles.brand}>
          pacefold.
        </Text>

        <View style={styles.iconBox}>
          <Icon
            size={48}
            color="#B6F43B"
            strokeWidth={1.5}
          />
        </View>

        <Text style={styles.title}>
          {title}
        </Text>

        <Text style={styles.description}>
          {description}
        </Text>

        <Text style={styles.sectionTitle}>
          Planned features
        </Text>

        {features.map((feature) => (
          <View
            key={feature}
            style={styles.featureCard}
          >
            <View style={styles.dot} />

            <Text style={styles.featureText}>
              {feature}
            </Text>
          </View>
        ))}

        <Text style={styles.status}>
          MODULE UNDER DEVELOPMENT
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  content: {
    padding: 24,
    gap: 18,
  },

  brand: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    color: '#B6F43B',
  },

  iconBox: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: '#222F1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
  },

  description: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 24,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    marginTop: 12,
  },

  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 16,
    padding: 18,
    gap: 12,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B6F43B',
  },

  featureText: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },

  status: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 10,
  },
});

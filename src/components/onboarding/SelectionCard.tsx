

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    Circle,
    LucideIcon,
} from 'lucide-react-native';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

interface SelectionCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  selected: boolean;
  onPress: () => void;
}

export default function SelectionCard({
  title,
  description,
  icon: Icon,
  selected,
  onPress,
}: SelectionCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [{ scale: scale.value }],
    })
  );

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{
          checked: selected,
        }}
        onPress={() => {
          void Haptics.selectionAsync()
            .catch(() => {});

          onPress();
        }}
        onPressIn={() => {
          scale.value = withSpring(0.97);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        style={[
          styles.card,
          selected && styles.selectedCard,
        ]}
      >
        <View style={styles.iconBox}>
          <Icon
            size={25}
            color="#B6F43B"
            strokeWidth={2}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>
            {title}
          </Text>

          {description && (
            <Text style={styles.description}>
              {description}
            </Text>
          )}
        </View>

        {selected ? (
          <CheckCircle2
            size={23}
            color="#B6F43B"
          />
        ) : (
          <Circle
            size={23}
            color="#59645B"
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    minHeight: 78,
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
  },

  selectedCard: {
    backgroundColor: '#222F1A',
    borderColor: '#B6F43B',
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#303B2A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    flex: 1,
    gap: 5,
  },

  title: {
    color: '#F5F7F5',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },

  description: {
    color: '#A4AAA5',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
});

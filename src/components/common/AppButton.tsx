

import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
} from 'react-native';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';
import { ArrowRight } from 'lucide-react-native';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  showArrow?: boolean;
  variant?: 'primary' | 'secondary';
}

export default function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  showArrow = true,
  variant = 'primary',
}: AppButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;

  const handlePress = () => {
    void Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Light
    ).catch(() => {});

    onPress();
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          disabled: isDisabled,
          busy: loading,
        }}
        disabled={isDisabled}
        onPress={handlePress}
        onPressIn={() => {
          scale.value = withSpring(0.96);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        style={[
          styles.button,
          isPrimary
            ? styles.primary
            : styles.secondary,
          isDisabled && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={isPrimary ? '#101211' : '#B6F43B'}
          />
        ) : (
          <>
            <Text
              style={[
                styles.text,
                {
                  color: isPrimary
                    ? '#101211'
                    : '#B6F43B',
                },
              ]}
            >
              {title}
            </Text>

            {showArrow && (
              <ArrowRight
                size={21}
                color={
                  isPrimary ? '#101211' : '#B6F43B'
                }
                strokeWidth={2.5}
              />
            )}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },

  primary: {
    backgroundColor: '#B6F43B',
  },

  secondary: {
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
  },

  text: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },

  disabled: {
    opacity: 0.5,
  },
});

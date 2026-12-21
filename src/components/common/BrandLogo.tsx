
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  showText?: boolean;
}

export default function BrandLogo({
  size = 60,
  showText = true,
}: BrandLogoProps) {
  return (
    <View style={styles.container}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
      >
        <Path
          d="M10 52 L32 52 L45 18 L59 82 L73 40 L90 40"
          stroke="#B6F43B"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>

      {showText && (
        <Text style={styles.logoText}>
          pace<Text style={styles.accent}>fold.</Text>
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 38,
    color: '#F5F7F5',
    letterSpacing: -2,
  },

  accent: {
    color: '#B6F43B',
  },
});

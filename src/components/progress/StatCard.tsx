
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type {
    LucideIcon,
} from 'lucide-react-native';

interface StatCardProps {

  title: string;

  value: string | number;

  icon: LucideIcon;

  color?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = '#B6F43B',
}: StatCardProps) {

  return (
    <View style={styles.card}>

      <View style={styles.iconBox}>

        <Icon
          size={23}
          color={color}
          strokeWidth={1.8}
        />

      </View>

      <Text
        style={styles.value}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {value}
      </Text>

      <Text style={styles.title}>
        {title}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 140,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  value: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
  },

  title: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
});
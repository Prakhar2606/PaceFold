import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import * as Haptics from 'expo-haptics';

import {
    CheckCircle2,
    Circle,
} from 'lucide-react-native';

import type {
    LucideIcon,
} from 'lucide-react-native';

interface ProfileOptionProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  selected: boolean;
  onPress: () => void;
}

export default function ProfileOption({

  title,
  description,
  icon: Icon,
  selected,
  onPress,

}: ProfileOptionProps) {

  return (

    <Pressable

      accessibilityRole="radio"

      accessibilityState={{ selected }}

      onPress={() => {

        void Haptics.selectionAsync()
          .catch(() => {});

        onPress();
      }}

      style={({ pressed }) => [

        styles.container,

        selected && styles.selected,

        pressed && {
          opacity: 0.75,
        },

      ]}

    >

      {Icon && (

        <View style={styles.iconBox}>

          <Icon
            size={24}
            color={
              selected
                ? '#B6F43B'
                : '#A4AAA5'
            }
          />

        </View>

      )}

      <View style={styles.info}>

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
          color="#596159"
        />

      )}

    </Pressable>
  );
}

const styles = StyleSheet.create({

  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 18,
    padding: 16,
    gap: 13,
  },

  selected: {
    backgroundColor: '#26391D',
    borderColor: '#B6F43B',
  },

  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    flex: 1,
    gap: 5,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  description: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 18,
  },

});
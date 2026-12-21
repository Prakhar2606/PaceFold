import {
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import type {
    KeyboardTypeOptions,
} from 'react-native';

import type {
    LucideIcon,
} from 'lucide-react-native';

interface ProfileInputProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  icon?: LucideIcon;
  unit?: string;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
}

export default function ProfileInput({

  label,
  value,
  onChangeText,
  icon: Icon,
  unit,
  placeholder,
  keyboardType = 'default',
  maxLength = 60,

}: ProfileInputProps) {

  return (

    <View style={styles.container}>

      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.inputWrapper}>

        {Icon && (
          <Icon
            size={21}
            color="#B6F43B"
          />
        )}

        <TextInput

          style={styles.input}

          value={value}

          onChangeText={onChangeText}

          keyboardType={keyboardType}

          placeholder={placeholder}

          placeholderTextColor="#8A948B"

          maxLength={maxLength}

          accessibilityLabel={label}

          selectionColor="#B6F43B"

        />

        {unit && (

          <Text style={styles.unit}>
            {unit}
          </Text>

        )}

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    gap: 9,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 17,
    paddingHorizontal: 15,
    minHeight: 58,
    gap: 10,
  },

  input: {
    flex: 1,
    minWidth: 0,
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    paddingVertical: 14,
  },

  unit: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

});
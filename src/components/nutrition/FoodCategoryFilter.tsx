
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
} from 'react-native';

import * as Haptics from 'expo-haptics';

import {
    FOOD_CATEGORIES,
} from '@/data/foods';

import type {
    FoodCategoryFilter as Category,
} from '@/engines/FoodSearchEngine';

interface Props {
  selected: Category;
  onSelect: (category: Category) => void;
}

const CATEGORIES: Category[] = [
  'All',
  'High Protein',
  ...FOOD_CATEGORIES,
];

export default function FoodCategoryFilter({
  selected,
  onSelect,
}: Props) {

  return (

    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >

      {CATEGORIES.map(category => {

        const active =
          selected === category;

        return (

          <Pressable
            key={category}
            accessibilityRole="radio"
            accessibilityState={{
              selected: active,
            }}
            style={[
              styles.chip,
              active && styles.activeChip,
            ]}
            onPress={() => {

              Haptics.selectionAsync()
                .catch(() => {});

              onSelect(category);
            }}
          >

            <Text
              style={[
                styles.label,
                active && styles.activeLabel,
              ]}
            >
              {category}
            </Text>

          </Pressable>
        );
      })}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  content: {
    gap: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },

  chip: {
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 25,
  },

  activeChip: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  activeLabel: {
    color: '#101211',
    fontFamily: 'Inter_700Bold',
  },
});
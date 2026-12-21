
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Apple,
    Beef,
    Coffee,
    Egg,
    Leaf,
    Milk,
    PlusCircle,
    Utensils,
    Wheat,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import type {
    SearchableFood,
} from '@/data/foods';

interface FoodCardProps {
  food: SearchableFood;
  onPress: () => void;
}

function getFoodIcon(food: SearchableFood) {

  switch (food.category) {

    case 'Fruits':
      return Apple;

    case 'Dairy':
      return Milk;

    case 'Beverages':
      return Coffee;

    case 'Breads':
    case 'Rice & Grains':
      return Wheat;

    case 'Non-Veg':
      return food.containsEgg ? Egg : Beef;

    case 'Vegetables':
      return Leaf;

    default:
      return Utensils;
  }
}

export default function FoodCard({
  food,
  onPress,
}: FoodCardProps) {

  const Icon = getFoodIcon(food);

  const dietColor = food.isVegetarian
    ? '#B6F43B'
    : food.containsEgg
      ? '#F3A85B'
      : '#FF6262';

  return (

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Select ${food.name}`}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
      onPress={() => {

        Haptics.selectionAsync()
          .catch(() => {});

        onPress();
      }}
    >

      <View style={styles.iconBox}>
        <Icon
          size={25}
          color="#B6F43B"
          strokeWidth={1.8}
        />
      </View>

      <View style={styles.info}>

        <View style={styles.nameRow}>

          <View
            style={[
              styles.dietIndicator,
              { borderColor: dietColor },
            ]}
          >
            <View
              style={[
                styles.dietDot,
                { backgroundColor: dietColor },
              ]}
            />
          </View>

          <Text
            style={styles.name}
            numberOfLines={2}
          >
            {food.name}
          </Text>

        </View>

        <Text style={styles.serving}>
          {food.servingSize} {food.servingUnit}
          {' · '}{food.category}
        </Text>

        <Text style={styles.protein}>
          {food.nutrients.protein}g protein
        </Text>

      </View>

      <View style={styles.energy}>

        <Text style={styles.calories}>
          {food.nutrients.calories}
        </Text>

        <Text style={styles.unit}>
          kcal
        </Text>

      </View>

      <PlusCircle
        size={25}
        color="#B6F43B"
        strokeWidth={1.8}
      />

    </Pressable>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  pressed: {
    opacity: 0.75,
  },

  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    flex: 1,
    gap: 5,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  dietIndicator: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dietDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  name: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  serving: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
  },

  protein: {
    color: '#B6F43B',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  energy: {
    alignItems: 'flex-end',
  },

  calories: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 21,
  },

  unit: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
  },
});
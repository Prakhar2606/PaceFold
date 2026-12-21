
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Coffee,
    Moon,
    Pencil,
    Plus,
    Sun,
    Sunrise,
    Trash2,
} from 'lucide-react-native';

import {
    MEAL_LABELS,
    type FoodDiaryEntry,
    type MealSummary,
} from '@/types/foodDiary';

interface Props {
  meal: MealSummary;
  disabled?: boolean;
  onAdd: () => void;
  onEdit: (entry: FoodDiaryEntry) => void;
  onDelete: (entry: FoodDiaryEntry) => void;
}

const ICONS = {
  breakfast: Sunrise,
  lunch: Sun,
  snacks: Coffee,
  dinner: Moon,
};

export default function MealCard({
  meal,
  disabled = false,
  onAdd,
  onEdit,
  onDelete,
}: Props) {

  const Icon = ICONS[meal.mealType];

  return (
    <View style={styles.card}>

      <View style={styles.header}>

        <View style={styles.iconBox}>
          <Icon size={25} color="#B6F43B" />
        </View>

        <View style={styles.flex}>

          <Text style={styles.title}>
            {MEAL_LABELS[meal.mealType]}
          </Text>

          <Text style={styles.subtitle}>
            {Math.round(meal.totalCalories)} kcal
            {' · '}
            {meal.entries.length} foods
          </Text>

        </View>

        <Pressable
          style={styles.addButton}
          disabled={disabled}
          onPress={onAdd}
          accessibilityLabel={
            `Add food to ${MEAL_LABELS[meal.mealType]}`
          }
        >
          <Plus size={24} color="#101211" />
        </Pressable>

      </View>

      <View style={styles.divider} />

      {meal.entries.length === 0 ? (

        <Pressable
          disabled={disabled}
          onPress={onAdd}
          style={styles.empty}
        >
          <Plus size={18} color="#8A948B" />

          <Text style={styles.subtitle}>
            Add your food
          </Text>
        </Pressable>

      ) : (

        meal.entries.map(entry => (

          <View
            key={entry.id}
            style={styles.entry}
          >

            <View style={styles.flex}>

              <Text style={styles.foodName}>
                {entry.foodName}
              </Text>

              <Text style={styles.subtitle}>
                {entry.quantity} {entry.servingUnit}
                {' · '}
                {entry.nutrients.protein}g protein
              </Text>

              <Text style={styles.calories}>
                {entry.nutrients.calories} kcal
              </Text>

            </View>

            <Pressable
              disabled={disabled}
              style={styles.action}
              onPress={() => onEdit(entry)}
              accessibilityLabel={`Edit ${entry.foodName}`}
            >
              <Pencil size={18} color="#B6F43B" />
            </Pressable>

            <Pressable
              disabled={disabled}
              style={styles.action}
              onPress={() => onDelete(entry)}
              accessibilityLabel={`Delete ${entry.foodName}`}
            >
              <Trash2 size={18} color="#FF6262" />
            </Pressable>

          </View>
        ))
      )}

      {meal.entries.length > 0 && (

        <View style={styles.macros}>

          <Text style={styles.protein}>
            P {meal.totalProtein}g
          </Text>

          <Text style={styles.carbs}>
            C {meal.totalCarbohydrates}g
          </Text>

          <Text style={styles.fat}>
            F {meal.totalFat}g
          </Text>

        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 14,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },

  addButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#B6F43B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: '#343B34',
  },

  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },

  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },

  foodName: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  calories: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  action: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  macros: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#191D1A',
    padding: 12,
    borderRadius: 12,
  },

  protein: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  carbs: {
    color: '#F3A85B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  fat: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
});
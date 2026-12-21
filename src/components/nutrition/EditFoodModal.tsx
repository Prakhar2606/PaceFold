import {
    useEffect,
    useState,
} from 'react';

import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    Minus,
    Plus,
    X,
} from 'lucide-react-native';

import AppButton from '@/components/common/AppButton';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import {
    useFoodDiaryStore,
} from '@/store/useFoodDiaryStore';

import {
    MEAL_LABELS,
    MEAL_TYPES,
    type FoodDiaryEntry,
    type MealType,
} from '@/types/foodDiary';

interface Props {
  entry: FoodDiaryEntry | null;
  visible: boolean;
  onClose: () => void;
}

export default function EditFoodModal({
  entry,
  visible,
  onClose,
}: Props) {

  const [quantity, setQuantity] =
    useState('');

  const [meal, setMeal] =
    useState<MealType>('breakfast');

  const [submitting, setSubmitting] =
    useState(false);

  const saving = useFoodDiaryStore(
    state => state.saving
  );

  const updateQuantity = useFoodDiaryStore(
    state => state.updateQuantity
  );

  const moveFood = useFoodDiaryStore(
    state => state.moveFood
  );

  useEffect(() => {

    if (entry && visible) {

      setQuantity(String(entry.quantity));

      setMeal(entry.mealType);
    }

  }, [entry, visible]);

  if (!entry) {
    return null;
  }

  const amount = Number(quantity);

  const measured =
    entry.servingUnit === 'g' ||
    entry.servingUnit === 'ml';

  const maximum = measured ? 5000 : 50;

  const step = measured ? 25 : 0.5;

  const valid =
    Number.isFinite(amount) &&
    amount > 0 &&
    amount <= maximum;

  const busy = saving || submitting;

  const nutrients = valid

    ? FoodDiaryEngine.recalculatePortion(
        entry,
        amount
      )

    : entry.nutrients;

  const changeQuantity = (direction: number) => {

    const current = valid
      ? amount
      : entry.quantity;

    const next = Math.min(
      maximum,
      Math.max(
        measured ? 1 : 0.25,
        current + direction * step
      )
    );

    setQuantity(
      String(Number(next.toFixed(2)))
    );
  };

  const handleSave = async () => {

    if (!valid || busy) {
      return;
    }

    setSubmitting(true);

    try {

      if (amount !== entry.quantity) {

        const result = await updateQuantity(
          entry.id,
          amount
        );

        if (!result.success) {

          Alert.alert('Error', result.message);

          return;
        }
      }

      if (meal !== entry.mealType) {

        const result = await moveFood(
          entry.id,
          meal
        );

        if (!result.success) {

          Alert.alert(
            'Meal change failed',
            'Your quantity change may already be saved. ' +
            result.message
          );

          onClose();

          return;
        }
      }

      onClose();

    } catch (error) {

      Alert.alert('Error', String(error));

    } finally {

      setSubmitting(false);
    }
  };

  const close = () => {

    if (!busy) {
      onClose();
    }
  };

  return (

    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={close}
    >

      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >

        <SafeAreaView
          edges={['bottom']}
          style={styles.sheet}
        >

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >

            <View style={styles.header}>

              <View style={styles.flex}>

                <Text style={styles.title}>
                  Edit food
                </Text>

                <Text style={styles.subtitle}>
                  {entry.foodName}
                </Text>

              </View>

              <Pressable
                disabled={busy}
                onPress={close}
              >
                <X size={25} color="#A4AAA5" />
              </Pressable>

            </View>

            <Text style={styles.label}>
              QUANTITY
            </Text>

            <View style={styles.quantityRow}>

              <Pressable
                style={styles.stepButton}
                disabled={busy}
                onPress={() => changeQuantity(-1)}
              >
                <Minus size={25} color="#B6F43B" />
              </Pressable>

              <View style={styles.flex}>

                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="decimal-pad"
                  editable={!busy}
                  style={styles.input}
                  selectTextOnFocus
                  maxLength={7}
                />

                <Text style={styles.unit}>
                  {entry.servingUnit}
                </Text>

              </View>

              <Pressable
                style={styles.stepButton}
                disabled={busy}
                onPress={() => changeQuantity(1)}
              >
                <Plus size={25} color="#B6F43B" />
              </Pressable>

            </View>

            <View style={styles.calorieCard}>

              <Text style={styles.calories}>
                {valid ? nutrients.calories : '--'}
              </Text>

              <Text style={styles.subtitle}>
                Estimated kcal
              </Text>

              <Text style={styles.subtitle}>
                P {nutrients.protein}g
                {' · '}
                C {nutrients.carbohydrates}g
                {' · '}
                F {nutrients.fat}g
              </Text>

            </View>

            <Text style={styles.label}>
              SELECT MEAL
            </Text>

            <View style={styles.mealGrid}>

              {MEAL_TYPES.map(type => (

                <Pressable
                  key={type}
                  disabled={busy}
                  onPress={() => setMeal(type)}
                  style={[
                    styles.mealChip,
                    meal === type &&
                      styles.activeMeal,
                  ]}
                >

                  <Text
                    style={[
                      styles.mealText,
                      meal === type &&
                        styles.activeMealText,
                    ]}
                  >
                    {MEAL_LABELS[type]}
                  </Text>

                </Pressable>
              ))}

            </View>

            <AppButton
              title="Save changes"
              loading={busy}
              disabled={!valid || busy}
              onPress={handleSave}
            />

          </ScrollView>

        </SafeAreaView>

      </KeyboardAvoidingView>

    </Modal>
  );
}

const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },

  sheet: {
    backgroundColor: '#191D1A',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '92%',
  },

  content: {
    padding: 24,
    gap: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  stepButton: {
    width: 52,
    height: 52,
    backgroundColor: '#232725',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  input: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 38,
    textAlign: 'center',
  },

  unit: {
    color: '#A4AAA5',
    textAlign: 'center',
  },

  calorieCard: {
    backgroundColor: '#26391D',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },

  calories: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 42,
  },

  mealGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  mealChip: {
    width: '48%',
    flexGrow: 1,
    padding: 15,
    backgroundColor: '#232725',
    borderRadius: 14,
    alignItems: 'center',
  },

  activeMeal: {
    backgroundColor: '#B6F43B',
  },

  mealText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
  },

  activeMealText: {
    color: '#101211',
  },
});
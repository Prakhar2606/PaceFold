import {
    useEffect,
    useState,
} from 'react';

import {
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
    Flame,
    Info,
    Minus,
    Plus,
    Utensils,
    X,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import AppButton from '@/components/common/AppButton';

import { NutritionEngine } from '@/engines/NutritionEngine';

import type {
    SearchableFood,
} from '@/data/foods';

import type {
    MacroNutrients,
} from '@/types/nutrition';

interface Props {
  food: SearchableFood | null;
  visible: boolean;
  onClose: () => void;
  onConfirm: (
    food: SearchableFood,
    quantity: number,
    nutrients: MacroNutrients
  ) => void;
}

export default function PortionSelector({
  food,
  visible,
  onClose,
  onConfirm,
}: Props) {

  const [quantity, setQuantity] =
    useState('1');

  useEffect(() => {

    if (food && visible) {

      setQuantity(
        String(food.servingSize)
      );
    }

  }, [food, visible]);

  if (!food) {
    return null;
  }

  const numericQuantity =
    Number(quantity);

  const isMeasured =
    food.servingUnit === 'g' ||
    food.servingUnit === 'ml';

  const maximum = isMeasured
    ? 5000
    : 50;

  const valid =
    Number.isFinite(numericQuantity) &&
    numericQuantity > 0 &&
    numericQuantity <= maximum;

  const nutrients = valid

    ? NutritionEngine.calculateFoodNutrition(
        food,
        numericQuantity
      )

    : {
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fat: 0,
      };

  const updateQuantity = (value: number) => {

    const next = Math.min(
      maximum,
      Math.max(
        isMeasured ? 1 : 0.25,
        value
      )
    );

    setQuantity(
      String(Number(next.toFixed(2)))
    );

    Haptics.selectionAsync()
      .catch(() => {});
  };

  const changeQuantity = (
    direction: number
  ) => {

    const step = isMeasured ? 25 : 0.5;

    updateQuantity(
      (valid
        ? numericQuantity
        : food.servingSize) +
      step * direction
    );
  };

  const macros = [
    {
      label: 'Protein',
      value: nutrients.protein,
      color: '#B6F43B',
    },
    {
      label: 'Carbs',
      value: nutrients.carbohydrates,
      color: '#F3A85B',
    },
    {
      label: 'Fat',
      value: nutrients.fat,
      color: '#69D9C3',
    },
  ];

  return (

    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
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

          <View style={styles.handle} />

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >

            <View style={styles.header}>

              <View style={styles.foodIcon}>
                <Utensils
                  size={27}
                  color="#B6F43B"
                />
              </View>

              <View style={styles.flex}>

                <Text style={styles.title}>
                  {food.name}
                </Text>

                <Text style={styles.subtitle}>
                  {food.nutrients.calories} kcal
                  {' per '}
                  {food.servingSize}
                  {' '}
                  {food.servingUnit}
                </Text>

              </View>

              <Pressable
                style={styles.closeButton}
                onPress={onClose}
                accessibilityLabel="Close"
              >
                <X
                  size={24}
                  color="#A4AAA5"
                />
              </Pressable>

            </View>

            <View style={styles.divider} />

            <Text style={styles.eyebrow}>
              SELECT QUANTITY
            </Text>

            <View style={styles.quantityRow}>

              <Pressable
                style={styles.stepButton}
                accessibilityLabel="Decrease quantity"
                onPress={() => changeQuantity(-1)}
              >
                <Minus
                  size={25}
                  color="#B6F43B"
                />
              </Pressable>

              <View style={styles.quantityBox}>

                <TextInput
                  style={styles.quantityInput}
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  maxLength={7}
                  accessibilityLabel="Food quantity"
                />

                <Text style={styles.subtitle}>
                  {food.servingUnit}
                </Text>

              </View>

              <Pressable
                style={styles.stepButton}
                accessibilityLabel="Increase quantity"
                onPress={() => changeQuantity(1)}
              >
                <Plus
                  size={25}
                  color="#B6F43B"
                />
              </Pressable>

            </View>

            <View style={styles.presetRow}>

              {[0.5, 1, 1.5, 2].map(multiplier => {

                const amount =
                  food.servingSize * multiplier;

                const selected =
                  numericQuantity === amount;

                return (

                  <Pressable
                    key={multiplier}
                    style={[
                      styles.preset,
                      selected &&
                        styles.selectedPreset,
                    ]}
                    onPress={() =>
                      updateQuantity(amount)
                    }
                  >

                    <Text
                      style={[
                        styles.presetText,
                        selected &&
                          styles.selectedPresetText,
                      ]}
                    >
                      {multiplier}x
                    </Text>

                  </Pressable>
                );
              })}

            </View>

            {!valid && (

              <Text style={styles.error}>
                Enter a quantity greater than 0
                and no more than {maximum}
                {' '}{food.servingUnit}.
              </Text>

            )}

            <View style={styles.calorieCard}>

              <Flame
                size={30}
                color="#B6F43B"
              />

              <Text style={styles.calories}>
                {nutrients.calories}
              </Text>

              <Text style={styles.subtitle}>
                Estimated calories
              </Text>

            </View>

            <View style={styles.macroRow}>

              {macros.map(macro => (

                <View
                  key={macro.label}
                  style={styles.macroCard}
                >

                  <Text
                    style={[
                      styles.macroValue,
                      { color: macro.color },
                    ]}
                  >
                    {macro.value}g
                  </Text>

                  <Text style={styles.subtitle}>
                    {macro.label}
                  </Text>

                </View>
              ))}

            </View>

            <View style={styles.note}>

              <Info
                size={17}
                color="#A4AAA5"
              />

              <Text style={styles.noteText}>
                Nutrition values are estimates.
                Ingredients, brands and cooking
                methods can change actual values.
              </Text>

            </View>

            <AppButton
              title="Confirm portion"
              disabled={!valid}
              onPress={() => {

                if (!valid) {
                  return;
                }

                onConfirm(
                  food,
                  numericQuantity,
                  nutrients
                );
              }}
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
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },

  sheet: {
    maxHeight: '92%',
    backgroundColor: '#191D1A',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderColor: '#343B34',
  },

  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#59645B',
    alignSelf: 'center',
    marginTop: 12,
  },

  content: {
    padding: 22,
    gap: 19,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  foodIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  flex: {
    flex: 1,
    gap: 5,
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

  closeButton: {
    padding: 8,
  },

  divider: {
    height: 1,
    backgroundColor: '#343B34',
  },

  eyebrow: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.5,
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  stepButton: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantityBox: {
    flex: 1,
    alignItems: 'center',
  },

  quantityInput: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 40,
    textAlign: 'center',
    width: '100%',
  },

  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },

  preset: {
    flex: 1,
    padding: 12,
    borderRadius: 13,
    backgroundColor: '#232725',
    alignItems: 'center',
  },

  selectedPreset: {
    backgroundColor: '#B6F43B',
  },

  presetText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },

  selectedPresetText: {
    color: '#101211',
  },

  calorieCard: {
    backgroundColor: '#26391D',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 20,
    alignItems: 'center',
    gap: 5,
  },

  calories: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 46,
  },

  macroRow: {
    flexDirection: 'row',
    gap: 10,
  },

  macroCard: {
    flex: 1,
    backgroundColor: '#232725',
    borderRadius: 16,
    padding: 14,
    gap: 7,
    alignItems: 'center',
  },

  macroValue: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },

  noteText: {
    flex: 1,
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 18,
  },

  error: {
    color: '#FF6262',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
});
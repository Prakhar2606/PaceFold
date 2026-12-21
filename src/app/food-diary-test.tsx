import {
    useEffect,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,

    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,

    Database,

    Plus,
    RefreshCw,
    Trash2,
} from 'lucide-react-native';

import {
    useFoodDiaryStore,
} from '@/store/useFoodDiaryStore';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import {
    foodDiaryRepository,
} from '@/repositories/FoodDiaryRepository';

import {
    MEAL_LABELS,
} from '@/types/foodDiary';

const TEST_DATE = '2000-01-01';

export default function FoodDiaryTestScreen() {

  const router = useRouter();

  const {

    entries,

    summary,

    loading,

    saving,

    error,

    loadDate,

    addFood,

    updateQuantity,

    moveFood,

    deleteFood,

  } = useFoodDiaryStore();

  const [testing, setTesting] =
    useState(false);

  useEffect(() => {

    if (!__DEV__) {
      return;
    }

    void loadDate(TEST_DATE);

  }, [loadDate]);

  const addTestFood = async () => {

    const result = await addFood({

      foodId: 'test-roti',

      foodName: 'Test Roti',

      mealType: 'breakfast',

      date: TEST_DATE,

      quantity: 2,

      servingUnit: 'piece',

      nutrients: {

        calories: 220,

        protein: 7,

        carbohydrates: 44,

        fat: 1.6,
      },
    });

    Alert.alert(

      result.success
        ? 'Success'
        : 'Error',

      result.message
    );
  };

  const addPaneer = async () => {

    const result = await addFood({

      foodId: 'test-paneer',

      foodName: 'Test Paneer',

      mealType: 'lunch',

      date: TEST_DATE,

      quantity: 100,

      servingUnit: 'g',

      nutrients: {

        calories: 265,

        protein: 18,

        carbohydrates: 3,

        fat: 20,
      },
    });

    Alert.alert(

      result.success
        ? 'Success'
        : 'Error',

      result.message
    );
  };

  const clearTestData = async () => {

    try {

      await foodDiaryRepository.clearDate(
        TEST_DATE
      );

      await loadDate(TEST_DATE);

    } catch (error) {

      Alert.alert(

        'Error',

        String(error)
      );
    }
  };

  const runAutomatedTest = async () => {

    setTesting(true);

    let testId: string | null = null;

    try {

      const entry =
        await foodDiaryRepository.addEntry({

          foodId: 'automated-test',

          foodName: 'Automated Test Food',

          mealType: 'breakfast',

          date: TEST_DATE,

          quantity: 1,

          servingUnit: 'piece',

          nutrients: {

            calories: 100,

            protein: 5,

            carbohydrates: 15,

            fat: 2,
          },
        });

      testId = entry.id;

      const saved =
        await foodDiaryRepository
          .getEntryById(entry.id);

      if (!saved) {

        throw new Error(
          'Create/read test failed.'
        );
      }

      const nutrients =
        FoodDiaryEngine.recalculatePortion(
          saved,
          2
        );

      const updated =
        await foodDiaryRepository.updateEntry(

          entry.id,

          {

            quantity: 2,

            nutrients,

            mealType: 'lunch',
          }
        );

      const reloaded =
        await foodDiaryRepository
          .getEntryById(entry.id);

      if (
        updated.quantity !== 2 ||
        reloaded?.nutrients.calories !== 200 ||
        reloaded?.nutrients.protein !== 10 ||
        reloaded?.mealType !== 'lunch'
      ) {

        throw new Error(
          'Update test failed.'
        );
      }

      const dailySummary =
        FoodDiaryEngine.getDailySummary(

          TEST_DATE,

          [updated]
        );

      if (
        dailySummary.totalCalories !== 200 ||
        dailySummary.totalEntries !== 1
      ) {

        throw new Error(
          'Aggregation test failed.'
        );
      }

      await foodDiaryRepository.deleteEntry(
        entry.id
      );

      const deleted =
        await foodDiaryRepository
          .getEntryById(entry.id);

      if (deleted !== null) {

        throw new Error(
          'Delete test failed.'
        );
      }

      testId = null;

      Alert.alert(

        'All tests passed',

        'Create, Read, Update, Delete and aggregation are working.'
      );

    } catch (error) {

      Alert.alert(

        'Test failed',

        String(error)
      );

    } finally {

      if (testId) {

        await foodDiaryRepository
          .deleteEntry(testId)
          .catch(() => {});
      }

      await loadDate(TEST_DATE);

      setTesting(false);
    }
  };

  const handleBack = async () => {

    await useFoodDiaryStore
      .getState()
      .goToToday();

    if (router.canGoBack()) {

      router.back();

    } else {

      router.replace('/food');
    }
  };

  if (!__DEV__) {

    return (

      <SafeAreaView style={styles.container}>

        <Text style={styles.title}>
          Development screen unavailable.
        </Text>

        <Pressable
          onPress={() => router.replace('/food')}
        >
          <Text style={styles.green}>
            Return to Food
          </Text>
        </Pressable>

      </SafeAreaView>
    );
  }

  const busy =
    loading || saving || testing;

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <Pressable
          onPress={handleBack}
          disabled={busy}
        >

          <ArrowLeft
            size={25}
            color="#F5F7F5"
          />

        </Pressable>

        <Database
          size={45}
          color="#B6F43B"
        />

        <Text style={styles.title}>
          Food Diary Test
        </Text>

        <Text style={styles.subtitle}>
          SQLite database verification
        </Text>

        <Text style={styles.subtitle}>
          Test date: {TEST_DATE}
        </Text>

        {busy && (

          <ActivityIndicator
            size="large"
            color="#B6F43B"
          />

        )}

        {error && (

          <Text style={styles.error}>
            {error}
          </Text>

        )}

        <View style={styles.summaryCard}>

          <Text style={styles.subtitle}>
            TOTAL CALORIES
          </Text>

          <Text style={styles.calories}>
            {summary.totalCalories}
          </Text>

          <Text style={styles.green}>
            Protein: {summary.totalProtein} g
          </Text>

          <Text style={styles.white}>
            Carbs:
            {' '}
            {summary.totalCarbohydrates} g
          </Text>

          <Text style={styles.white}>
            Fat: {summary.totalFat} g
          </Text>

          <Text style={styles.subtitle}>
            Entries: {summary.totalEntries}
          </Text>

        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={addTestFood}
          disabled={busy}
        >

          <Plus
            size={20}
            color="#101211"
          />

          <Text style={styles.buttonText}>
            Add 2 Roti
          </Text>

        </Pressable>

        <Pressable
          style={styles.primaryButton}
          onPress={addPaneer}
          disabled={busy}
        >

          <Plus
            size={20}
            color="#101211"
          />

          <Text style={styles.buttonText}>
            Add 100g Paneer
          </Text>

        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          disabled={busy}
          onPress={() => loadDate(TEST_DATE)}
        >

          <RefreshCw
            size={18}
            color="#B6F43B"
          />

          <Text style={styles.green}>
            Reload from SQLite
          </Text>

        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          disabled={busy}
          onPress={runAutomatedTest}
        >

          <Text style={styles.green}>
            Run Automated CRUD Test
          </Text>

        </Pressable>

        <Text style={styles.sectionTitle}>
          Saved food entries
        </Text>

        {entries.length === 0 && (

          <Text style={styles.subtitle}>
            No food entries saved.
          </Text>

        )}

        {entries.map(entry => (

          <View
            key={entry.id}
            style={styles.entryCard}
          >

            <Text style={styles.entryTitle}>
              {entry.foodName}
            </Text>

            <Text style={styles.subtitle}>
              {MEAL_LABELS[entry.mealType]}
              {' · '}
              {entry.quantity}
              {' '}
              {entry.servingUnit}
            </Text>

            <Text style={styles.green}>
              {entry.nutrients.calories} kcal
            </Text>

            <View style={styles.actions}>

              <Pressable
                style={styles.actionButton}
                disabled={busy}
                onPress={async () => {

                  const result =
                    await updateQuantity(
                      entry.id,
                      entry.quantity * 2
                    );

                  if (!result.success) {

                    Alert.alert(
                      'Error',
                      result.message
                    );
                  }
                }}
              >

                <Text style={styles.green}>
                  Double
                </Text>

              </Pressable>

              <Pressable
                style={styles.actionButton}
                disabled={busy}
                onPress={async () => {

                  const result =
                    await moveFood(
                      entry.id,
                      'dinner'
                    );

                  if (!result.success) {

                    Alert.alert(
                      'Error',
                      result.message
                    );
                  }
                }}
              >

                <Text style={styles.green}>
                  Move to dinner
                </Text>

              </Pressable>

              <Pressable
                style={styles.actionButton}
                disabled={busy}
                onPress={async () => {

                  const result =
                    await deleteFood(entry.id);

                  if (!result.success) {

                    Alert.alert(
                      'Error',
                      result.message
                    );
                  }
                }}
              >

                <Trash2
                  size={19}
                  color="#FF6262"
                />

              </Pressable>

            </View>

          </View>
        ))}

        <Pressable
          style={styles.deleteButton}
          disabled={busy}
          onPress={() => {

            Alert.alert(

              'Clear test data?',

              'Only records on the test date will be removed.',

              [

                {
                  text: 'Cancel',
                  style: 'cancel',
                },

                {
                  text: 'Clear',
                  style: 'destructive',
                  onPress: clearTestData,
                },
              ]
            );
          }}
        >

          <Trash2
            size={20}
            color="#FF6262"
          />

          <Text style={styles.error}>
            Clear Test Data
          </Text>

        </Pressable>

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: '#101211',
  },

  content: {

    padding: 22,

    gap: 16,
  },

  title: {

    color: '#F5F7F5',

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 30,
  },

  subtitle: {

    color: '#A4AAA5',

    fontFamily: 'Inter_400Regular',

    fontSize: 13,
  },

  summaryCard: {

    backgroundColor: '#232725',

    borderRadius: 24,

    padding: 22,

    gap: 10,
  },

  calories: {

    color: '#B6F43B',

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 48,
  },

  green: {

    color: '#B6F43B',

    fontFamily: 'Inter_600SemiBold',

    fontSize: 13,
  },

  white: {

    color: '#F5F7F5',

    fontFamily: 'Inter_500Medium',

    fontSize: 13,
  },

  primaryButton: {

    backgroundColor: '#B6F43B',

    borderRadius: 16,

    padding: 17,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 10,
  },

  buttonText: {

    color: '#101211',

    fontFamily: 'Inter_700Bold',

    fontSize: 14,
  },

  secondaryButton: {

    backgroundColor: '#232725',

    borderRadius: 16,

    padding: 17,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 10,
  },

  sectionTitle: {

    color: '#F5F7F5',

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 22,
  },

  entryCard: {

    backgroundColor: '#232725',

    borderRadius: 18,

    padding: 16,

    gap: 10,
  },

  entryTitle: {

    color: '#F5F7F5',

    fontFamily: 'Inter_700Bold',

    fontSize: 16,
  },

  actions: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 8,
  },

  actionButton: {

    backgroundColor: '#343B34',

    padding: 10,

    borderRadius: 10,
  },

  deleteButton: {

    backgroundColor: '#321D1D',

    borderRadius: 16,

    padding: 17,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 10,
  },

  error: {

    color: '#FF6262',

    fontFamily: 'Inter_600SemiBold',

    fontSize: 13,
  },
});
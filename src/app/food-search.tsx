import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Keyboard,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    Stack,
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    Database,
    Leaf,
    Search,
    Utensils,
    X,
} from 'lucide-react-native';

import FoodCard from '@/components/nutrition/FoodCard';

import FoodCategoryFilter from '@/components/nutrition/FoodCategoryFilter';

import PortionSelector from '@/components/nutrition/PortionSelector';

import {
    foodSearchEngine,
    type FoodCategoryFilter as Category,
} from '@/engines/FoodSearchEngine';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import {
    useNutritionStore,
} from '@/store/useNutritionStore';

import {
    useFoodDiaryStore,
} from '@/store/useFoodDiaryStore';

import {
    MEAL_LABELS,
    MEAL_TYPES,
    type MealType,
} from '@/types/foodDiary';

import type {
    SearchableFood,
} from '@/data/foods';

import type {
    MacroNutrients,
} from '@/types/nutrition';

export default function FoodSearchScreen() {

  const router = useRouter();

  const params = useLocalSearchParams<{
    mealType?: string;
    date?: string;
  }>();

  const initialMeal = MEAL_TYPES.includes(
    params.mealType as MealType
  )

    ? params.mealType as MealType

    : 'breakfast';

  const [mealType, setMealType] =
    useState<MealType>(initialMeal);

  const today = FoodDiaryEngine.getLocalDate();

  const requestedDate = params.date;

  const selectedDate =
    typeof requestedDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
    requestedDate <= today

      ? requestedDate

      : today;

  const dietPreference = useNutritionStore(
    state => state.dietPreference
  );

  const addFood = useFoodDiaryStore(
    state => state.addFood
  );

  const saving = useFoodDiaryStore(
    state => state.saving
  );

  const [hydrated, setHydrated] = useState(
    useNutritionStore.persist.hasHydrated()
  );

  const [query, setQuery] = useState('');

  const [category, setCategory] =
    useState<Category>('All');

  const [applyDietFilter, setApplyDietFilter] =
    useState(true);

  const [selectedFood, setSelectedFood] =
    useState<SearchableFood | null>(null);

  const [addedCount, setAddedCount] =
    useState(0);

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  const busy = saving || submitting;

  useEffect(() => {

    const unsubscribe =
      useNutritionStore.persist.onFinishHydration(
        () => setHydrated(true)
      );

    setHydrated(
      useNutritionStore.persist.hasHydrated()
    );

    return unsubscribe;

  }, []);

  const results = useMemo(() => {

    return foodSearchEngine.search({

      query,

      category,

      dietPreference: applyDietFilter
        ? dietPreference
        : 'no-preference',
    });

  }, [
    query,
    category,
    dietPreference,
    applyDietFilter,
  ]);

  const handleBack = () => {

    if (busy) {
      return;
    }

    Keyboard.dismiss();

    if (router.canGoBack()) {

      router.back();

    } else {

      router.replace('/food');
    }
  };

  const handleConfirm = async (
    food: SearchableFood,
    quantity: number,
    nutrients: MacroNutrients
  ) => {

    if (submitLock.current || busy) {
      return;
    }

    submitLock.current = true;

    setSubmitting(true);

    try {

      const result = await addFood({

        foodId: food.id,

        foodName: food.name,

        mealType,

        date: selectedDate,

        quantity,

        servingUnit: food.servingUnit,

        nutrients,
      });

      if (!result.success) {

        Alert.alert('Unable to save', result.message);

        return;
      }

      setSelectedFood(null);

      setAddedCount(count => count + 1);

    } catch (error) {

      Alert.alert('Error', String(error));

    } finally {

      submitLock.current = false;

      setSubmitting(false);
    }
  };

  if (!hydrated) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

      </View>
    );
  }

  return (

    <SafeAreaView style={styles.container}>

      <Stack.Screen
        options={{
          headerShown: false,
          gestureEnabled: !busy,
        }}
      />

      <View style={styles.header}>

        <Pressable
          style={styles.backButton}
          disabled={busy}
          onPress={handleBack}
        >
          <ArrowLeft size={24} color="#F5F7F5" />
        </Pressable>

        <View style={styles.flex}>

          <Text style={styles.title}>
            Add food
          </Text>

          <Text style={styles.subtitle}>
            {FoodDiaryEngine.formatDate(selectedDate)}
          </Text>

        </View>

        <Database size={24} color="#B6F43B" />

      </View>

      <Text style={styles.heading}>
        Find your food.
      </Text>

      <Text style={styles.subtitle}>
        {foodSearchEngine.getTotalFoods()}
        {' '}foods available offline
      </Text>

      <View style={styles.mealRow}>

        {MEAL_TYPES.map(type => (

          <Pressable
            key={type}
            disabled={busy}
            onPress={() => setMealType(type)}
            style={[
              styles.mealChip,
              mealType === type &&
                styles.activeChip,
            ]}
          >

            <Text
              style={[
                styles.mealText,
                mealType === type &&
                  styles.activeText,
              ]}
            >
              {MEAL_LABELS[type]}
            </Text>

          </Pressable>
        ))}

      </View>

      <View style={styles.searchBox}>

        <Search size={22} color="#A4AAA5" />

        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search roti, dal, paneer..."
          placeholderTextColor="#8A948B"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />

        {query.length > 0 && (

          <Pressable onPress={() => setQuery('')}>

            <X size={20} color="#A4AAA5" />

          </Pressable>
        )}

      </View>

      <View style={styles.categories}>

        <FoodCategoryFilter
          selected={category}
          onSelect={setCategory}
        />

      </View>

      <Pressable
        style={styles.dietFilter}
        onPress={() =>
          setApplyDietFilter(value => !value)
        }
      >

        <Leaf size={18} color="#B6F43B" />

        <Text style={styles.subtitle}>
          Diet filter: {applyDietFilter
            ? dietPreference
            : 'All foods'}
        </Text>

        <Text style={styles.green}>
          {applyDietFilter ? 'ON' : 'OFF'}
        </Text>

      </Pressable>

      <View style={styles.resultsHeader}>

        <Text style={styles.title}>
          {query ? 'Search results' : 'Explore foods'}
        </Text>

        <Text style={styles.subtitle}>
          {results.length} foods
        </Text>

      </View>

      <FlatList
        style={styles.flex}
        data={results}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => (
          <View style={{ height: 10 }} />
        )}
        renderItem={({ item }) => (

          <FoodCard
            food={item}
            onPress={() => {

              if (busy) {
                return;
              }

              Keyboard.dismiss();

              setSelectedFood(item);
            }}
          />

        )}
        ListEmptyComponent={

          <View style={styles.empty}>

            <Utensils size={36} color="#B6F43B" />

            <Text style={styles.title}>
              No foods found
            </Text>

            <Text style={styles.subtitle}>
              Try another search or change filters.
            </Text>

            <Pressable
              onPress={() => {

                setQuery('');

                setCategory('All');

                setApplyDietFilter(false);
              }}
            >

              <Text style={styles.green}>
                Clear filters
              </Text>

            </Pressable>

          </View>
        }
      />

      <View style={styles.footer}>

        <View style={styles.flex}>

          <Text style={styles.green}>
            {addedCount} foods added
          </Text>

          <Text style={styles.subtitle}>
            Saved to your food diary
          </Text>

        </View>

        <Pressable
          style={styles.doneButton}
          disabled={busy}
          onPress={handleBack}
        >

          <Text style={styles.doneText}>
            Done
          </Text>

        </Pressable>

      </View>

      <PortionSelector
        food={selectedFood}
        visible={selectedFood !== null}
        onClose={() => {

          if (!submitLock.current) {

            setSelectedFood(null);
          }
        }}
        onConfirm={handleConfirm}
      />

      {busy && (

        <View style={styles.savingOverlay}>

          <ActivityIndicator
            size="large"
            color="#B6F43B"
          />

          <Text style={styles.green}>
            Saving food...
          </Text>

        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
    paddingHorizontal: 20,
  },

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
  },

  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
    marginTop: 10,
    marginBottom: 5,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },

  mealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginVertical: 16,
  },

  mealChip: {
    flexGrow: 1,
    backgroundColor: '#232725',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },

  activeChip: {
    backgroundColor: '#B6F43B',
  },

  mealText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  activeText: {
    color: '#101211',
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#343B34',
    paddingHorizontal: 14,
    gap: 10,
    minHeight: 55,
  },

  input: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    paddingVertical: 12,
  },

  categories: {
    paddingVertical: 10,
  },

  dietFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: '#26391D',
    borderRadius: 12,
    padding: 12,
  },

  green: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },

  list: {
    paddingBottom: 15,
  },

  empty: {
    backgroundColor: '#232725',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    gap: 15,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderColor: '#343B34',
    paddingVertical: 12,
  },

  doneButton: {
    backgroundColor: '#B6F43B',
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 28,
  },

  doneText: {
    color: '#101211',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  savingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
});
import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import {
    CheckCircle2,
    Droplets,
    Plus,
    Settings2,
    Trash2,
    Undo2,
    X,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import AppButton from '@/components/common/AppButton';

import {
    HydrationEngine,
} from '@/engines/HydrationEngine';

import {
    useHydrationStore,
} from '@/store/useHydrationStore';

import {
    FoodDiaryEngine,
} from '@/engines/FoodDiaryEngine';

import {
    QUICK_WATER_AMOUNTS,
} from '@/types/hydration';

interface Props {
  date: string;
}

type ModalMode =
  | 'goal'
  | 'custom'
  | 'history'
  | null;

export default function HydrationCard({
  date,
}: Props) {

  const {

    entries,

    dailyGoalMl,

    dailyGoals,

    addWater,

    undoLastEntry,

    removeEntry,

    setDailyGoal,

  } = useHydrationStore();

  const [hydrated, setHydrated] = useState(
    useHydrationStore.persist.hasHydrated()
  );

  const [modal, setModal] =
    useState<ModalMode>(null);

  const [input, setInput] =
    useState('');

  const isToday =
    date === FoodDiaryEngine.getLocalDate();

  useEffect(() => {

    const unsubscribe =
      useHydrationStore.persist.onFinishHydration(
        () => setHydrated(true)
      );

    setHydrated(
      useHydrationStore.persist.hasHydrated()
    );

    return unsubscribe;

  }, []);

  const summary = useMemo(() =>

    HydrationEngine.getDailySummary(

      date,

      entries,

      dailyGoals[date] ?? dailyGoalMl
    ),

    [
      date,
      entries,
      dailyGoals,
      dailyGoalMl,
    ]
  );

  const progress = useSharedValue(0);

  useEffect(() => {

    progress.value = withTiming(

      Math.min(summary.percentage / 100, 1),

      { duration: 700 }
    );

  }, [summary.percentage, progress]);

  const animatedStyle =
    useAnimatedStyle(() => ({

      width: `${progress.value * 100}%`,
    }));

  const handleAddWater = (
    amountMl: number
  ) => {

    const success = addWater(
      date,
      amountMl
    );

    if (!success) {

      Alert.alert(
        'Invalid amount',
        'Enter a valid water quantity.'
      );

      return false;
    }

    void Haptics.impactAsync(
      Haptics.ImpactFeedbackStyle.Light
    ).catch(() => {});

    return true;
  };

  const openGoal = () => {

    setInput(String(dailyGoalMl));

    setModal('goal');
  };

  const openCustom = () => {

    setInput('250');

    setModal('custom');
  };

  const handleSave = () => {

    const amount = Number(input);

    if (modal === 'goal') {

      if (!setDailyGoal(amount)) {

        Alert.alert(
          'Invalid goal',
          'Enter a goal between 500 and 5000 ml.'
        );

        return;
      }

    } else if (modal === 'custom') {

      if (!handleAddWater(amount)) {
        return;
      }
    }

    setModal(null);
  };

  const validInput = modal === 'goal'

    ? HydrationEngine.validateGoal(
        Number(input)
      )

    : HydrationEngine.validateAmount(
        Number(input)
      );

  if (!hydrated) {

    return (

      <View style={styles.card}>

        <ActivityIndicator color="#69D9C3" />

      </View>
    );
  }

  return (

    <View style={styles.card}>

      <View style={styles.header}>

        <View style={styles.iconBox}>

          <Droplets
            size={28}
            color="#69D9C3"
          />

        </View>

        <View style={styles.flex}>

          <Text style={styles.title}>
            Hydration
          </Text>

          <Text style={styles.subtitle}>
            Daily water intake
          </Text>

        </View>

        {isToday && (

          <Pressable
            style={styles.iconButton}
            onPress={openGoal}
            accessibilityLabel="Edit water goal"
          >

            <Settings2
              size={22}
              color="#69D9C3"
            />

          </Pressable>
        )}

      </View>

      <View style={styles.amountRow}>

        <Text style={styles.amount}>

          {HydrationEngine.formatLitres(
            summary.consumedMl
          )}

        </Text>

        <Text style={styles.subtitle}>

          / {HydrationEngine.formatLitres(
            summary.targetMl
          )} L

        </Text>

        <View style={styles.flex} />

        <Text style={styles.percentage}>
          {summary.percentage}%
        </Text>

      </View>

      <View style={styles.track}>

        <Animated.View
          style={[
            styles.fill,
            animatedStyle,
          ]}
        />

      </View>

      <View style={styles.glasses}>

        {Array.from(
          { length: 8 },
          (_, index) => {

            const fill = Math.max(

              0,

              Math.min(

                summary.consumedMl /
                  (summary.targetMl / 8)
                  - index,

                1
              )
            );

            return (

              <View
                key={index}
                style={styles.glass}
              >

                <View
                  style={[
                    styles.glassFill,
                    {
                      height: `${fill * 100}%`,
                    },
                  ]}
                />

              </View>
            );
          }
        )}

      </View>

      {summary.goalCompleted ? (

        <View style={styles.goalComplete}>

          <CheckCircle2
            size={18}
            color="#69D9C3"
          />

          <Text style={styles.teal}>
            Daily water goal reached
          </Text>

        </View>

      ) : (

        <Text style={styles.subtitle}>

          {summary.remainingMl} ml remaining
          toward your goal

        </Text>
      )}

      <View style={styles.quickRow}>

        {QUICK_WATER_AMOUNTS.map(amount => (

          <Pressable
            key={amount}
            style={styles.quickButton}
            onPress={() =>
              handleAddWater(amount)
            }
          >

            <Plus
              size={18}
              color="#69D9C3"
            />

            <Text style={styles.teal}>
              {amount} ml
            </Text>

          </Pressable>
        ))}

      </View>

      <View style={styles.actions}>

        <Pressable
          style={styles.secondaryButton}
          onPress={openCustom}
        >

          <Text style={styles.teal}>
            Custom amount
          </Text>

        </Pressable>

        <Pressable
          style={[
            styles.secondaryButton,
            {
              opacity:
                summary.entries.length > 0
                  ? 1
                  : 0.4,
            },
          ]}
          disabled={summary.entries.length === 0}
          onPress={() => undoLastEntry(date)}
        >

          <Undo2
            size={17}
            color="#A4AAA5"
          />

          <Text style={styles.subtitle}>
            Undo
          </Text>

        </Pressable>

      </View>

      <Pressable
        onPress={() => setModal('history')}
        style={styles.historyButton}
      >

        <Text style={styles.teal}>
          View water history
        </Text>

        <Text style={styles.subtitle}>
          {summary.entries.length} entries
        </Text>

      </Pressable>

      <Modal
        visible={modal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setModal(null)}
      >

        <View style={styles.overlay}>

          <View style={styles.sheet}>

            <View style={styles.header}>

              <Text style={[
                styles.modalTitle,
                styles.flex,
              ]}>

                {modal === 'goal'

                  ? 'Daily water goal'

                  : modal === 'custom'

                    ? 'Add water'

                    : 'Water history'}

              </Text>

              <Pressable
                onPress={() => setModal(null)}
              >

                <X
                  size={24}
                  color="#A4AAA5"
                />

              </Pressable>

            </View>

            {modal === 'history' ? (

              <ScrollView
                style={{ maxHeight: 350 }}
                contentContainerStyle={{
                  gap: 10,
                }}
              >

                {summary.entries.length === 0 && (

                  <Text style={styles.subtitle}>
                    No water logged for this date.
                  </Text>
                )}

                {[...summary.entries]
                  .reverse()
                  .map(entry => (

                    <View
                      key={entry.id}
                      style={styles.historyEntry}
                    >

                      <Droplets
                        size={21}
                        color="#69D9C3"
                      />

                      <View style={styles.flex}>

                        <Text style={styles.teal}>
                          {entry.amountMl} ml
                        </Text>

                        <Text style={styles.subtitle}>

                          {new Date(
                            entry.createdAt
                          ).toLocaleTimeString(
                            'en-IN',
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )}

                        </Text>

                      </View>

                      <Pressable
                        onPress={() => {

                          Alert.alert(

                            'Remove entry?',

                            `Remove ${entry.amountMl} ml?`,

                            [

                              {
                                text: 'Cancel',
                                style: 'cancel',
                              },

                              {
                                text: 'Remove',
                                style: 'destructive',
                                onPress: () =>
                                  removeEntry(entry.id),
                              },
                            ]
                          );
                        }}
                      >

                        <Trash2
                          size={19}
                          color="#FF6262"
                        />

                      </Pressable>

                    </View>
                  ))}

              </ScrollView>

            ) : (

              <>

                <Text style={styles.subtitle}>

                  {modal === 'goal'

                    ? 'Set your preferred tracking goal. Follow any fluid limits advised by your doctor.'

                    : 'Enter the amount of water you drank.'}

                </Text>

                <TextInput
                  value={input}
                  onChangeText={setInput}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.input}
                  selectTextOnFocus
                />

                <Text style={[
                  styles.subtitle,
                  { textAlign: 'center' },
                ]}>
                  millilitres
                </Text>

                <AppButton
                  title={
                    modal === 'goal'
                      ? 'Save goal'
                      : 'Add water'
                  }
                  disabled={!validInput}
                  onPress={handleSave}
                />

              </>
            )}

          </View>

        </View>

      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#192925',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#304A40',
    padding: 20,
    gap: 17,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  flex: {
    flex: 1,
  },

  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#233D36',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },

  amount: {
    color: '#69D9C3',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 42,
  },

  percentage: {
    color: '#69D9C3',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
  },

  track: {
    height: 9,
    backgroundColor: '#304A40',
    borderRadius: 10,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#69D9C3',
    borderRadius: 10,
  },

  glasses: {
    flexDirection: 'row',
    gap: 7,
  },

  glass: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: '#69D9C3',
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
    backgroundColor: '#233D36',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },

  glassFill: {
    backgroundColor: '#69D9C3',
  },

  goalComplete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  teal: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },

  quickButton: {
    flex: 1,
    backgroundColor: '#233D36',
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 5,
  },

  actions: {
    flexDirection: 'row',
    gap: 10,
  },

  secondaryButton: {
    flex: 1,
    minHeight: 44,
    backgroundColor: '#192925',
    borderWidth: 1,
    borderColor: '#304A40',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },

  historyButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },

  sheet: {
    backgroundColor: '#232725',
    borderRadius: 24,
    padding: 22,
    gap: 20,
    maxHeight: '85%',
  },

  modalTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  input: {
    backgroundColor: '#191D1A',
    borderRadius: 15,
    padding: 15,
    color: '#69D9C3',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 38,
    textAlign: 'center',
  },

  historyEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#191D1A',
    padding: 15,
    borderRadius: 14,
  },
});
import {
    useMemo,
    useState,
} from 'react';

import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    CheckCircle2,
    Lock,
    Trophy,
    X,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import Animated, {
    FadeInDown,
    ZoomIn,
} from 'react-native-reanimated';

import AchievementCard from '@/components/gamification/AchievementCard';

import {
    AchievementEngine,
} from '@/engines/AchievementEngine';

import {
    useGamificationStore,
} from '@/store/useGamificationStore';

import {
    useHistoryStore,
} from '@/store/useHistoryStore';

import {
    ACHIEVEMENT_TIER_COLORS,
    type AchievementCategory,
} from '@/types/achievement';

type CategoryFilter =
  | 'all'
  | AchievementCategory;

type StatusFilter =
  | 'all'
  | 'unlocked'
  | 'locked';

const CATEGORIES: {

  id: CategoryFilter;

  label: string;

}[] = [

  { id: 'all', label: 'All' },

  { id: 'workout', label: 'Workout' },

  { id: 'nutrition', label: 'Nutrition' },

  { id: 'hydration', label: 'Hydration' },

  { id: 'consistency', label: 'Consistency' },

  { id: 'level', label: 'Levels' },

  { id: 'special', label: 'Special' },
];

const STATUS_FILTERS: StatusFilter[] = [

  'all',

  'unlocked',

  'locked',
];

export default function AchievementCollection() {

  const transactions = useGamificationStore(
    state => state.transactions
  );

  const records = useHistoryStore(
    state => state.records
  );

  const [category, setCategory] =
    useState<CategoryFilter>('all');

  const [status, setStatus] =
    useState<StatusFilter>('all');

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const engine = useMemo(() =>

    new AchievementEngine(
      records,
      transactions
    ),

    [records, transactions]
  );

  const progress = useMemo(
    () => engine.getProgress(),
    [engine]
  );

  const unlockedCount = progress.filter(
    item => item.unlocked
  ).length;

  const completion = progress.length > 0

    ? Math.round(
        unlockedCount / progress.length * 100
      )

    : 0;

  const filtered = progress.filter(item => {

    const categoryMatches =

      category === 'all' ||

      item.achievement.category === category;

    const statusMatches =

      status === 'all' ||

      (status === 'unlocked' && item.unlocked) ||

      (status === 'locked' && !item.unlocked);

    return categoryMatches && statusMatches;
  });

  const selected = progress.find(
    item => item.achievement.id === selectedId
  );

  const nextAchievement = progress

    .filter(item => !item.unlocked)

    .sort(
      (a, b) => b.percentage - a.percentage
    )[0];

  return (

    <View style={styles.container}>

      <LinearGradient
        colors={['#2C4020', '#191D1A']}
        style={styles.hero}
      >

        <Trophy
          size={36}
          color="#B6F43B"
        />

        <Text style={styles.eyebrow}>
          YOUR TROPHY COLLECTION
        </Text>

        <Text style={styles.heroValue}>

          {unlockedCount} / {progress.length}

        </Text>

        <Text style={styles.subtitle}>
          Achievements unlocked
        </Text>

        <View style={styles.track}>

          <View
            style={[
              styles.fill,
              { width: `${completion}%` },
            ]}
          />

        </View>

        <View style={styles.row}>

          <Text style={styles.subtitle}>
            {completion}% collected
          </Text>

          <Text style={styles.lime}>

            +{engine.getAchievementXP()} XP

          </Text>

        </View>

      </LinearGradient>

      {nextAchievement && (

        <Pressable
          style={styles.nextCard}
          onPress={() =>

            setSelectedId(
              nextAchievement.achievement.id
            )
          }
        >

          <View style={styles.row}>

            <Text style={styles.lime}>
              NEXT ACHIEVEMENT
            </Text>

            <Text style={styles.subtitle}>
              {nextAchievement.percentage}%
            </Text>

          </View>

          <Text style={styles.title}>
            {nextAchievement.achievement.name}
          </Text>

          <Text style={styles.subtitle}>
            {nextAchievement.achievement.description}
          </Text>

          <View style={styles.track}>

            <View
              style={[
                styles.fill,
                {
                  width:
                    `${nextAchievement.percentage}%`,
                },
              ]}
            />

          </View>

        </Pressable>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >

        {CATEGORIES.map(item => (

          <Pressable
            key={item.id}
            onPress={() => setCategory(item.id)}
            style={[
              styles.chip,
              category === item.id &&
                styles.selectedChip,
            ]}
          >

            <Text
              style={[
                styles.chipText,
                category === item.id &&
                  styles.selectedText,
              ]}
            >

              {item.label}

            </Text>

          </Pressable>
        ))}

      </ScrollView>

      <View style={styles.statusRow}>

        {STATUS_FILTERS.map(item => (

          <Pressable
            key={item}
            style={[
              styles.statusButton,
              status === item &&
                styles.selectedChip,
            ]}
            onPress={() => setStatus(item)}
          >

            <Text
              style={[
                styles.chipText,
                status === item &&
                  styles.selectedText,
              ]}
            >

              {item.charAt(0).toUpperCase() +
                item.slice(1)}

            </Text>

          </Pressable>
        ))}

      </View>

      <View style={styles.row}>

        <Text style={styles.title}>
          Achievements
        </Text>

        <Text style={styles.subtitle}>
          {filtered.length} badges
        </Text>

      </View>

      {filtered.length === 0 ? (

        <View style={styles.empty}>

          <Lock
            size={30}
            color="#8A948B"
          />

          <Text style={styles.subtitle}>
            No achievements match this filter.
          </Text>

        </View>

      ) : (

        <Animated.View
          entering={FadeInDown.duration(300)}
          style={styles.grid}
        >

          {filtered.map(item => (

            <AchievementCard
              key={item.achievement.id}
              progress={item}
              onPress={() =>

                setSelectedId(
                  item.achievement.id
                )
              }
            />
          ))}

        </Animated.View>
      )}

      <Modal
        visible={Boolean(selected)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedId(null)}
      >

        <View style={styles.overlay}>

          {selected && (

            <Animated.View
              entering={ZoomIn.duration(250)}
              style={styles.modal}
            >

              <Pressable
                style={styles.close}
                onPress={() => setSelectedId(null)}
                accessibilityLabel="Close details"
              >

                <X
                  size={24}
                  color="#A4AAA5"
                />

              </Pressable>

              <View
                style={[
                  styles.modalBadge,
                  {
                    borderColor:

                      ACHIEVEMENT_TIER_COLORS[
                        selected.achievement.tier
                      ],
                  },
                ]}
              >

                <Trophy
                  size={45}
                  color={

                    ACHIEVEMENT_TIER_COLORS[
                      selected.achievement.tier
                    ]
                  }
                />

              </View>

              <Text style={styles.modalTitle}>
                {selected.achievement.name}
              </Text>

              <Text style={styles.lime}>

                {selected.achievement.tier.toUpperCase()}
                {' · '}
                +{selected.achievement.xp} XP

              </Text>

              <Text style={styles.centerText}>
                {selected.achievement.description}
              </Text>

              <View style={styles.track}>

                <View
                  style={[
                    styles.fill,
                    {
                      width:
                        `${selected.percentage}%`,
                    },
                  ]}
                />

              </View>

              <Text style={styles.subtitle}>

                {selected.currentValue}
                {' / '}
                {selected.achievement.target}

              </Text>

              {selected.unlocked ? (

                <View style={styles.unlockedRow}>

                  <CheckCircle2
                    size={20}
                    color="#B6F43B"
                  />

                  <Text style={styles.lime}>
                    Achievement unlocked
                  </Text>

                </View>

              ) : (

                <View style={styles.unlockedRow}>

                  <Lock
                    size={18}
                    color="#8A948B"
                  />

                  <Text style={styles.subtitle}>
                    Keep making progress
                  </Text>

                </View>
              )}

              {selected.unlockedAt && (

                <Text style={styles.subtitle}>

                  Unlocked on{' '}

                  {new Date(
                    selected.unlockedAt
                  ).toLocaleDateString('en-IN')}

                </Text>
              )}

              <Pressable
                style={styles.doneButton}
                onPress={() => setSelectedId(null)}
              >

                <Text style={styles.doneText}>
                  Awesome
                </Text>

              </Pressable>

            </Animated.View>
          )}

        </View>

      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    gap: 18,
  },

  hero: {
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 22,
    gap: 12,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.4,
  },

  heroValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 46,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },

  lime: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  track: {
    height: 8,
    width: '100%',
    backgroundColor: '#343B34',
    borderRadius: 10,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 10,
  },

  nextCard: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 18,
    gap: 12,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
  },

  filters: {
    gap: 8,
  },

  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#232725',
    borderRadius: 14,
  },

  selectedChip: {
    backgroundColor: '#B6F43B',
  },

  chipText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  selectedText: {
    color: '#101211',
  },

  statusRow: {
    flexDirection: 'row',
    gap: 8,
  },

  statusButton: {
    flex: 1,
    backgroundColor: '#232725',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  empty: {
    backgroundColor: '#232725',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    gap: 12,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 24,
  },

  modal: {
    backgroundColor: '#232725',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },

  close: {
    alignSelf: 'flex-end',
  },

  modalBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    backgroundColor: '#191D1A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    textAlign: 'center',
  },

  centerText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },

  unlockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  doneButton: {
    backgroundColor: '#B6F43B',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
  },

  doneText: {
    color: '#101211',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },
});
import type {
    MissionDefinition,
    MissionId,
} from '@/types/mission';

export const MISSIONS: MissionDefinition[] = [

  {
    id: 'daily-workout',
    title: 'Daily Warrior',
    description: 'Complete your workout for today.',
    period: 'daily',
    xp: 50,
  },

  {
    id: 'daily-meals',
    title: 'Fuel Your Body',
    description: 'Track three meals today.',
    period: 'daily',
    xp: 20,
  },

  {
    id: 'daily-hydration',
    title: 'Stay Hydrated',
    description: 'Reach your daily hydration goal.',
    period: 'daily',
    xp: 25,
  },

  {
    id: 'daily-recovery',
    title: 'Recover & Recharge',
    description: 'Complete your scheduled recovery check-in.',
    period: 'daily',
    xp: 30,
  },

  {
    id: 'perfect-day',
    title: 'Perfect Day',
    description: 'Complete all applicable daily missions.',
    period: 'daily',
    xp: 50,
  },

  {
    id: 'weekly-workout',
    title: 'Weekly Warrior',
    description: 'Reach your weekly workout-day target.',
    period: 'weekly',
    xp: 150,
  },

  {
    id: 'weekly-nutrition',
    title: 'Nutrition Champion',
    description: 'Track meals on five different days.',
    period: 'weekly',
    xp: 100,
  },

  {
    id: 'weekly-hydration',
    title: 'Hydration Hero',
    description: 'Reach your water goal on five days.',
    period: 'weekly',
    xp: 100,
  },
];

export function getMissionById(
  id: string
): MissionDefinition | undefined {

  return MISSIONS.find(
    mission => mission.id === id
  );
}

export function createMissionEventId(
  id: MissionId,
  periodKey: string
): string {

  return `mission:${id}:${periodKey}`;
}

export function getMissionReward(
  eventId: string,
  rewardDate: string
): number {

  const parts = eventId.split(':');

  if (
    parts.length !== 3 ||
    parts[0] !== 'mission'
  ) {
    return 0;
  }

  const mission = getMissionById(parts[1]);

  if (!mission) {
    return 0;
  }

  const periodKey = parts[2];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(periodKey)) {
    return 0;
  }

  const parsed = new Date(
    `${periodKey}T12:00:00`
  );

  if (!Number.isFinite(parsed.getTime())) {
    return 0;
  }

  if (mission.period === 'daily') {

    return periodKey === rewardDate
      ? mission.xp
      : 0;
  }

  // Weekly rewards use Monday as period key.

  if (parsed.getDay() !== 1) {
    return 0;
  }

  const sunday = new Date(parsed);

  sunday.setDate(sunday.getDate() + 6);

  const end = [
    sunday.getFullYear(),
    String(sunday.getMonth() + 1).padStart(2, '0'),
    String(sunday.getDate()).padStart(2, '0'),
  ].join('-');

  return rewardDate >= periodKey &&
    rewardDate <= end
    ? mission.xp
    : 0;
}
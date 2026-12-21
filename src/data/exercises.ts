
import {
    Exercise,
    ExerciseCategory,
    ExerciseDifficulty,
    ExerciseEquipment,
    MuscleGroup,
    TrackingMode,
} from '@/types/workout';

interface ExerciseConfig {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: ExerciseEquipment;
  difficulty: ExerciseDifficulty;
  category: ExerciseCategory;
  instructions: string[];

  secondary?: MuscleGroup[];
  mode?: TrackingMode;
  reps?: number;
  duration?: number;
  safety?: string[];
}

function createExercise(
  config: ExerciseConfig
): Exercise {
  return {
    id: config.id,
    name: config.name,

    muscleGroup: config.muscle,
    secondaryMuscles: config.secondary ?? [],

    equipment: config.equipment,
    difficulty: config.difficulty,
    category: config.category,

    trackingMode: config.mode ?? 'reps',

    defaultReps:
      config.mode === 'duration'
        ? 0
        : config.reps ?? 12,

    defaultDuration:
      config.mode === 'duration'
        ? config.duration ?? 30
        : 0,

    instructions: config.instructions,

    safetyTips: config.safety ?? [
      'Use slow and controlled movements.',
      'Stop if you experience pain or dizziness.',
    ],

    aiSupported: false,
  };
}

export const EXERCISES: Exercise[] = [

  // ==============================
  // BODYWEIGHT EXERCISES (20)
  // ==============================

  createExercise({
    id: 'bodyweight-squat',
    name: 'Bodyweight Squat',
    muscle: 'legs',
    secondary: ['glutes', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Stand with feet shoulder-width apart.',
      'Lower your hips comfortably.',
      'Push through your feet to stand.',
    ],
    safety: [
      'Keep knees aligned with toes.',
      'Avoid forcing excessive depth.',
    ],
  }),

  createExercise({
    id: 'push-up',
    name: 'Push-up',
    muscle: 'chest',
    secondary: ['triceps', 'core'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'strength',
    reps: 8,
    instructions: [
      'Start in a high plank position.',
      'Bend elbows and lower your chest.',
      'Push back to the starting position.',
    ],
  }),

  createExercise({
    id: 'knee-push-up',
    name: 'Knee Push-up',
    muscle: 'chest',
    secondary: ['triceps'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    reps: 8,
    instructions: [
      'Place hands and knees on the floor.',
      'Keep shoulders, hips and knees aligned.',
      'Lower your chest and push back up.',
    ],
  }),

  createExercise({
    id: 'wall-push-up',
    name: 'Wall Push-up',
    muscle: 'chest',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Place your palms against a wall.',
      'Bend elbows and move toward the wall.',
      'Push back while keeping your body straight.',
    ],
  }),

  createExercise({
    id: 'reverse-lunge',
    name: 'Reverse Lunge',
    muscle: 'legs',
    secondary: ['glutes'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    reps: 10,
    instructions: [
      'Stand upright with feet hip-width apart.',
      'Step backward and bend both knees.',
      'Return to standing and alternate legs.',
    ],
  }),

  createExercise({
    id: 'forward-lunge',
    name: 'Forward Lunge',
    muscle: 'legs',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'strength',
    reps: 10,
    instructions: [
      'Step forward with one foot.',
      'Lower your body with control.',
      'Push back and alternate legs.',
    ],
  }),

  createExercise({
    id: 'glute-bridge',
    name: 'Glute Bridge',
    muscle: 'glutes',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Lie on your back with knees bent.',
      'Lift your hips by squeezing your glutes.',
      'Lower slowly without arching your back.',
    ],
  }),

  createExercise({
    id: 'plank',
    name: 'Forearm Plank',
    muscle: 'core',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'core',
    mode: 'duration',
    duration: 20,
    instructions: [
      'Place elbows beneath your shoulders.',
      'Extend your legs and brace your core.',
      'Hold while breathing normally.',
    ],
  }),

  createExercise({
    id: 'side-plank',
    name: 'Side Plank',
    muscle: 'core',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'core',
    mode: 'duration',
    duration: 20,
    instructions: [
      'Lie on your side with elbow under shoulder.',
      'Lift hips into a straight line.',
      'Hold and repeat on the other side.',
    ],
  }),

  createExercise({
    id: 'dead-bug',
    name: 'Dead Bug',
    muscle: 'core',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'core',
    reps: 10,
    instructions: [
      'Lie on your back with arms and knees raised.',
      'Extend opposite arm and leg slowly.',
      'Return and alternate sides.',
    ],
  }),

  createExercise({
    id: 'bird-dog',
    name: 'Bird Dog',
    muscle: 'core',
    secondary: ['back'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'core',
    reps: 10,
    instructions: [
      'Start on hands and knees.',
      'Extend opposite arm and leg.',
      'Return slowly and alternate sides.',
    ],
  }),

  createExercise({
    id: 'crunch',
    name: 'Abdominal Crunch',
    muscle: 'core',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'core',
    instructions: [
      'Lie down with knees bent.',
      'Lift shoulders slightly using your core.',
      'Lower slowly without pulling your neck.',
    ],
  }),

  createExercise({
    id: 'jumping-jack',
    name: 'Jumping Jacks',
    muscle: 'full-body',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'cardio',
    mode: 'duration',
    duration: 30,
    instructions: [
      'Start with feet together.',
      'Jump feet apart while raising arms.',
      'Return and repeat rhythmically.',
    ],
  }),

  createExercise({
    id: 'march-in-place',
    name: 'March in Place',
    muscle: 'full-body',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'cardio',
    mode: 'duration',
    duration: 45,
    instructions: [
      'Stand upright.',
      'Lift alternating knees comfortably.',
      'Move arms naturally while marching.',
    ],
  }),

  createExercise({
    id: 'high-knees',
    name: 'High Knees',
    muscle: 'full-body',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'cardio',
    mode: 'duration',
    duration: 30,
    instructions: [
      'Stand upright.',
      'Drive alternating knees upward.',
      'Maintain a comfortable rhythm.',
    ],
  }),

  createExercise({
    id: 'mountain-climber',
    name: 'Mountain Climbers',
    muscle: 'core',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    category: 'cardio',
    mode: 'duration',
    duration: 30,
    instructions: [
      'Start in a high plank.',
      'Bring one knee toward your chest.',
      'Alternate legs while keeping hips stable.',
    ],
  }),

  createExercise({
    id: 'burpee',
    name: 'Burpee',
    muscle: 'full-body',
    equipment: 'bodyweight',
    difficulty: 'advanced',
    category: 'cardio',
    reps: 6,
    instructions: [
      'Squat and place hands on the floor.',
      'Move feet back into a plank.',
      'Return feet forward and stand.',
    ],
  }),

  createExercise({
    id: 'calf-raise',
    name: 'Standing Calf Raise',
    muscle: 'legs',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    reps: 15,
    instructions: [
      'Stand upright with feet parallel.',
      'Raise your heels slowly.',
      'Lower with control.',
    ],
  }),

  createExercise({
    id: 'wall-sit',
    name: 'Wall Sit',
    muscle: 'legs',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'strength',
    mode: 'duration',
    duration: 20,
    instructions: [
      'Place your back against a wall.',
      'Slide down to a comfortable depth.',
      'Hold while breathing normally.',
    ],
  }),

  createExercise({
    id: 'cat-cow',
    name: 'Cat Cow Stretch',
    muscle: 'back',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    category: 'mobility',
    reps: 8,
    instructions: [
      'Start on hands and knees.',
      'Gently round your spine.',
      'Reverse into a comfortable arch.',
    ],
  }),

  // ==============================
  // DUMBBELL EXERCISES (16)
  // ==============================

  createExercise({
    id: 'dumbbell-squat',
    name: 'Dumbbell Squat',
    muscle: 'legs',
    secondary: ['glutes'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold dumbbells beside your body.',
      'Lower into a comfortable squat.',
      'Stand with control.',
    ],
  }),

  createExercise({
    id: 'goblet-squat',
    name: 'Goblet Squat',
    muscle: 'legs',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold one dumbbell near your chest.',
      'Lower your hips into a squat.',
      'Push through your feet to stand.',
    ],
  }),

  createExercise({
    id: 'dumbbell-floor-press',
    name: 'Dumbbell Floor Press',
    muscle: 'chest',
    secondary: ['triceps'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Lie on the floor holding dumbbells.',
      'Press weights upward over your chest.',
      'Lower until upper arms gently touch the floor.',
    ],
  }),

  createExercise({
    id: 'dumbbell-row',
    name: 'Dumbbell Bent-over Row',
    muscle: 'back',
    secondary: ['biceps'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hinge at your hips with a neutral spine.',
      'Pull dumbbells toward your ribs.',
      'Lower the weights slowly.',
    ],
  }),

  createExercise({
    id: 'dumbbell-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    muscle: 'shoulders',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    reps: 10,
    instructions: [
      'Hold dumbbells at shoulder height.',
      'Press overhead within comfortable range.',
      'Lower slowly without arching your back.',
    ],
  }),

  createExercise({
    id: 'dumbbell-bicep-curl',
    name: 'Dumbbell Bicep Curl',
    muscle: 'biceps',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold dumbbells with palms forward.',
      'Bend elbows without swinging.',
      'Lower with control.',
    ],
  }),

  createExercise({
    id: 'hammer-curl',
    name: 'Hammer Curl',
    muscle: 'biceps',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold dumbbells with palms facing inward.',
      'Curl the weights toward your shoulders.',
      'Lower slowly.',
    ],
  }),

  createExercise({
    id: 'lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscle: 'shoulders',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold light dumbbells at your sides.',
      'Raise arms toward shoulder height.',
      'Lower without swinging.',
    ],
  }),

  createExercise({
    id: 'front-raise',
    name: 'Dumbbell Front Raise',
    muscle: 'shoulders',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold light dumbbells in front of thighs.',
      'Raise arms to a comfortable height.',
      'Lower slowly.',
    ],
  }),

  createExercise({
    id: 'tricep-extension',
    name: 'Dumbbell Tricep Extension',
    muscle: 'triceps',
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    category: 'strength',
    instructions: [
      'Hold a dumbbell securely overhead.',
      'Bend elbows to lower the weight.',
      'Extend elbows with control.',
    ],
  }),

  createExercise({
    id: 'tricep-kickback',
    name: 'Dumbbell Tricep Kickback',
    muscle: 'triceps',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hinge forward with elbows bent.',
      'Extend forearms backward.',
      'Return without moving upper arms.',
    ],
  }),

  createExercise({
    id: 'dumbbell-rdl',
    name: 'Dumbbell Romanian Deadlift',
    muscle: 'glutes',
    secondary: ['legs', 'back'],
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    category: 'strength',
    instructions: [
      'Hold dumbbells in front of thighs.',
      'Hinge at hips with slightly bent knees.',
      'Return upright by extending hips.',
    ],
  }),

  createExercise({
    id: 'dumbbell-reverse-lunge',
    name: 'Dumbbell Reverse Lunge',
    muscle: 'legs',
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    category: 'strength',
    reps: 10,
    instructions: [
      'Hold dumbbells at your sides.',
      'Step backward and bend both knees.',
      'Return and alternate legs.',
    ],
  }),

  createExercise({
    id: 'dumbbell-shrug',
    name: 'Dumbbell Shrug',
    muscle: 'back',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    reps: 15,
    instructions: [
      'Hold dumbbells beside your body.',
      'Lift shoulders gently upward.',
      'Lower without rolling shoulders.',
    ],
  }),

  createExercise({
    id: 'farmers-hold',
    name: 'Dumbbell Farmers Hold',
    muscle: 'full-body',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    mode: 'duration',
    duration: 30,
    instructions: [
      'Hold dumbbells at your sides.',
      'Stand tall and brace your core.',
      'Hold while breathing normally.',
    ],
  }),

  createExercise({
    id: 'dumbbell-calf-raise',
    name: 'Dumbbell Calf Raise',
    muscle: 'legs',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    category: 'strength',
    reps: 15,
    instructions: [
      'Hold light dumbbells beside your body.',
      'Raise heels slowly.',
      'Lower with control.',
    ],
  }),

  // ==============================
  // BARBELL EXERCISES (5)
  // ==============================

  createExercise({
    id: 'barbell-squat',
    name: 'Barbell Back Squat',
    muscle: 'legs',
    equipment: 'barbell',
    difficulty: 'advanced',
    category: 'strength',
    reps: 8,
    instructions: [
      'Set the bar securely on a squat rack.',
      'Brace your core and squat with control.',
      'Return upright while maintaining balance.',
    ],
    safety: [
      'Use rack safety bars and appropriate load.',
      'Learn technique with qualified supervision.',
    ],
  }),

  createExercise({
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    muscle: 'chest',
    equipment: 'barbell',
    difficulty: 'intermediate',
    category: 'strength',
    reps: 8,
    instructions: [
      'Lie on a stable bench.',
      'Lower the bar toward your chest.',
      'Press upward with control.',
    ],
    safety: [
      'Use safety arms or a trained spotter.',
      'Do not attempt maximal loads alone.',
    ],
  }),

  createExercise({
    id: 'barbell-deadlift',
    name: 'Barbell Deadlift',
    muscle: 'glutes',
    secondary: ['legs', 'back'],
    equipment: 'barbell',
    difficulty: 'advanced',
    category: 'strength',
    reps: 6,
    instructions: [
      'Stand with the bar over your midfoot.',
      'Hinge and brace before lifting.',
      'Stand tall and lower the bar with control.',
    ],
    safety: [
      'Learn the movement with qualified supervision.',
      'Use a manageable load.',
    ],
  }),

  createExercise({
    id: 'barbell-row',
    name: 'Barbell Row',
    muscle: 'back',
    equipment: 'barbell',
    difficulty: 'intermediate',
    category: 'strength',
    reps: 10,
    instructions: [
      'Hinge forward while holding the bar.',
      'Pull the bar toward your torso.',
      'Lower slowly with a stable spine.',
    ],
  }),

  createExercise({
    id: 'barbell-curl',
    name: 'Barbell Bicep Curl',
    muscle: 'biceps',
    equipment: 'barbell',
    difficulty: 'intermediate',
    category: 'strength',
    instructions: [
      'Hold the bar with palms facing upward.',
      'Curl without swinging your torso.',
      'Lower with control.',
    ],
  }),

  // ==============================
  // MACHINE EXERCISES (5)
  // ==============================

  createExercise({
    id: 'leg-press',
    name: 'Leg Press',
    muscle: 'legs',
    equipment: 'machine',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Adjust the seat and place feet on platform.',
      'Lower within a comfortable range.',
      'Press without forcefully locking knees.',
    ],
  }),

  createExercise({
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscle: 'back',
    equipment: 'machine',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Adjust the seat and thigh support.',
      'Pull the bar toward your upper chest.',
      'Return slowly.',
    ],
  }),

  createExercise({
    id: 'machine-chest-press',
    name: 'Machine Chest Press',
    muscle: 'chest',
    equipment: 'machine',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Adjust handles to chest height.',
      'Press forward with control.',
      'Return slowly.',
    ],
  }),

  createExercise({
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    muscle: 'back',
    equipment: 'machine',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Sit upright with feet supported.',
      'Pull the handle toward your torso.',
      'Extend arms slowly.',
    ],
  }),

  createExercise({
    id: 'leg-curl',
    name: 'Machine Leg Curl',
    muscle: 'legs',
    equipment: 'machine',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Adjust the machine to fit your body.',
      'Bend knees against resistance.',
      'Return with control.',
    ],
  }),

  // ==============================
  // RESISTANCE BAND EXERCISES (4)
  // ==============================

  createExercise({
    id: 'band-row',
    name: 'Resistance Band Row',
    muscle: 'back',
    equipment: 'resistance-band',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Secure the band to a suitable anchor.',
      'Pull handles toward your ribs.',
      'Return slowly.',
    ],
    safety: [
      'Inspect the band and anchor before use.',
    ],
  }),

  createExercise({
    id: 'band-curl',
    name: 'Resistance Band Curl',
    muscle: 'biceps',
    equipment: 'resistance-band',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Stand securely on the band.',
      'Curl handles toward your shoulders.',
      'Lower slowly.',
    ],
  }),

  createExercise({
    id: 'band-pull-apart',
    name: 'Band Pull Apart',
    muscle: 'shoulders',
    equipment: 'resistance-band',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Hold the band in front of your chest.',
      'Pull hands apart with control.',
      'Return slowly.',
    ],
  }),

  createExercise({
    id: 'band-squat',
    name: 'Resistance Band Squat',
    muscle: 'legs',
    equipment: 'resistance-band',
    difficulty: 'beginner',
    category: 'strength',
    instructions: [
      'Stand securely on the band.',
      'Hold handles at shoulder height.',
      'Squat and return with control.',
    ],
  }),
];

export function getExerciseById(
  id: string
): Exercise | undefined {
  return EXERCISES.find(
    (exercise) => exercise.id === id
  );
}

export type MuscleGroup = "胸" | "背" | "腿" | "肩" | "手臂" | "核心" | "有氧" | "自定义";

export interface SetEntry {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
  completedAt: string;
  isWeightPr?: boolean;
  isRepsPr?: boolean;
  isVolumePr?: boolean;
}

export interface ExerciseEntry {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  sets: SetEntry[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  startedAt: string;
  endedAt?: string;
  exercises: ExerciseEntry[];
  note?: string;
}

export interface Quote {
  id: string;
  content: string;
  favorite: boolean;
  scene: "start" | "set" | "finish" | "any";
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  defaultReps: number;
  defaultWeight: number;
}

export interface UserSettings {
  weightUnit: "kg";
  restSeconds: number;
}

export interface PersistedState {
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  quotes: Quote[];
  templates: ExerciseTemplate[];
  settings: UserSettings;
  currentQuoteId: string;
}

import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { defaultQuotes, defaultSettings, defaultTemplates } from "../data/defaults";
import type { ExerciseEntry, ExerciseTemplate, MuscleGroup, PersistedState, Quote, SetEntry, WorkoutSession } from "../types";
import { todayKey, uid } from "../utils";

const STORAGE_KEY = "fitness-pump-state-v1";

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export const useWorkoutStore = defineStore("workout", () => {
  const sessions = ref<WorkoutSession[]>([]);
  const activeSession = ref<WorkoutSession | null>(null);
  const quotes = ref<Quote[]>(clone(defaultQuotes));
  const templates = ref<ExerciseTemplate[]>(clone(defaultTemplates));
  const settings = ref(clone(defaultSettings));
  const currentQuoteId = ref(defaultQuotes[0].id);

  const sortedSessions = computed(() =>
    [...sessions.value].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()),
  );

  const currentQuote = computed(() => {
    return quotes.value.find((quote) => quote.id === currentQuoteId.value) ?? quotes.value[0];
  });

  const trainingDateSet = computed(() => new Set(sessions.value.map((session) => session.date)));

  const lastTrainingDate = computed(() => sortedSessions.value[0]?.date ?? null);

  const weekTrainingCount = computed(() => {
    const now = new Date();
    const day = now.getDay() || 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - day + 1);
    monday.setHours(0, 0, 0, 0);
    return sessions.value.filter((session) => new Date(`${session.date}T12:00:00`) >= monday).length;
  });

  const persist = () => {
    const payload: PersistedState = {
      sessions: sessions.value,
      activeSession: activeSession.value,
      quotes: quotes.value,
      templates: templates.value,
      settings: settings.value,
      currentQuoteId: currentQuoteId.value,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  };

  const hydrate = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      persist();
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      sessions.value = parsed.sessions ?? [];
      activeSession.value = parsed.activeSession ?? null;
      quotes.value = parsed.quotes?.length ? parsed.quotes : clone(defaultQuotes);
      templates.value = parsed.templates?.length ? parsed.templates : clone(defaultTemplates);
      settings.value = parsed.settings ?? clone(defaultSettings);
      currentQuoteId.value = parsed.currentQuoteId ?? quotes.value[0].id;
    } catch {
      sessions.value = [];
      activeSession.value = null;
      quotes.value = clone(defaultQuotes);
      templates.value = clone(defaultTemplates);
      settings.value = clone(defaultSettings);
      currentQuoteId.value = defaultQuotes[0].id;
      persist();
    }
  };

  const randomQuote = (scene: Quote["scene"] = "any") => {
    const pool = quotes.value.filter((quote) => quote.scene === scene || quote.scene === "any");
    const usable = pool.length ? pool : quotes.value;
    const next = usable[Math.floor(Math.random() * usable.length)];
    currentQuoteId.value = next.id;
    persist();
  };

  const toggleFavoriteQuote = (quoteId: string) => {
    const quote = quotes.value.find((item) => item.id === quoteId);
    if (!quote) return;
    quote.favorite = !quote.favorite;
    persist();
  };

  const startWorkout = () => {
    if (activeSession.value) return;
    const now = new Date().toISOString();
    activeSession.value = {
      id: uid("session"),
      date: todayKey(),
      startedAt: now,
      exercises: [],
    };
    randomQuote("start");
    persist();
  };

  const finishWorkout = () => {
    if (!activeSession.value) return;
    const finished: WorkoutSession = {
      ...activeSession.value,
      endedAt: new Date().toISOString(),
    };
    sessions.value = [finished, ...sessions.value];
    activeSession.value = null;
    randomQuote("finish");
    persist();
  };

  const addTemplate = (name: string, muscleGroup: MuscleGroup, defaultReps = 10, defaultWeight = 0) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const existing = templates.value.find((template) => template.name === trimmed);
    if (existing) return existing;
    const template: ExerciseTemplate = {
      id: uid("tpl"),
      name: trimmed,
      muscleGroup,
      defaultReps,
      defaultWeight,
    };
    templates.value.push(template);
    persist();
    return template;
  };

  const addExercise = (template: ExerciseTemplate) => {
    if (!activeSession.value) startWorkout();
    if (!activeSession.value) return;
    const exercise: ExerciseEntry = {
      id: uid("exercise"),
      name: template.name,
      muscleGroup: template.muscleGroup,
      sets: [],
    };
    activeSession.value.exercises.push(exercise);
    addSet(exercise.id);
    persist();
  };

  const getExercise = (exerciseId: string) => {
    return activeSession.value?.exercises.find((exercise) => exercise.id === exerciseId) ?? null;
  };

  const bestBefore = (exerciseName: string) => {
    const best = {
      weight: 0,
      reps: 0,
      volume: 0,
    };

    sessions.value.forEach((session) => {
      session.exercises
        .filter((exercise) => exercise.name === exerciseName)
        .forEach((exercise) => {
          exercise.sets.forEach((set) => {
            best.weight = Math.max(best.weight, set.weight);
            best.reps = Math.max(best.reps, set.reps);
            best.volume = Math.max(best.volume, set.weight * set.reps);
          });
        });
    });

    return best;
  };

  const lastSetForExercise = (exerciseName: string) => {
    for (const session of sortedSessions.value) {
      const exercise = session.exercises.find((item) => item.name === exerciseName);
      const set = exercise?.sets.at(-1);
      if (set) return set;
    }
    return null;
  };

  const addSet = (exerciseId: string) => {
    const exercise = getExercise(exerciseId);
    if (!exercise) return;

    const previous = exercise.sets.at(-1);
    const lastHistorical = previous ? null : lastSetForExercise(exercise.name);
    const template = templates.value.find((item) => item.name === exercise.name);
    const reps = previous?.reps ?? lastHistorical?.reps ?? template?.defaultReps ?? 10;
    const weight = previous?.weight ?? lastHistorical?.weight ?? template?.defaultWeight ?? 0;
    const best = bestBefore(exercise.name);
    const set: SetEntry = {
      id: uid("set"),
      reps,
      weight,
      completed: true,
      completedAt: new Date().toISOString(),
      isWeightPr: weight > 0 && weight > best.weight,
      isRepsPr: reps > 0 && reps > best.reps,
      isVolumePr: weight * reps > 0 && weight * reps > best.volume,
    };
    exercise.sets.push(set);
    randomQuote("set");
    persist();
  };

  const updateSet = (exerciseId: string, setId: string, patch: Partial<Pick<SetEntry, "reps" | "weight" | "completed">>) => {
    const exercise = getExercise(exerciseId);
    const set = exercise?.sets.find((item) => item.id === setId);
    if (!set || !exercise) return;
    Object.assign(set, patch);
    const best = bestBefore(exercise.name);
    set.isWeightPr = set.weight > 0 && set.weight > best.weight;
    set.isRepsPr = set.reps > 0 && set.reps > best.reps;
    set.isVolumePr = set.weight * set.reps > 0 && set.weight * set.reps > best.volume;
    persist();
  };

  const deleteSet = (exerciseId: string, setId: string) => {
    const exercise = getExercise(exerciseId);
    if (!exercise) return;
    exercise.sets = exercise.sets.filter((set) => set.id !== setId);
    persist();
  };

  const deleteExercise = (exerciseId: string) => {
    if (!activeSession.value) return;
    activeSession.value.exercises = activeSession.value.exercises.filter((exercise) => exercise.id !== exerciseId);
    persist();
  };

  const deleteSession = (sessionId: string) => {
    sessions.value = sessions.value.filter((session) => session.id !== sessionId);
    persist();
  };

  return {
    sessions,
    activeSession,
    quotes,
    templates,
    settings,
    currentQuoteId,
    sortedSessions,
    currentQuote,
    trainingDateSet,
    lastTrainingDate,
    weekTrainingCount,
    hydrate,
    persist,
    randomQuote,
    toggleFavoriteQuote,
    startWorkout,
    finishWorkout,
    addTemplate,
    addExercise,
    addSet,
    updateSet,
    deleteSet,
    deleteExercise,
    deleteSession,
    bestBefore,
    lastSetForExercise,
  };
});

<script setup lang="ts">
import { Minus, Plus, Trash2, Trophy } from "lucide-vue-next";
import type { ExerciseEntry } from "../types";
import { formatTime } from "../utils";
import { useWorkoutStore } from "../stores/workout";

const props = defineProps<{
  exercise: ExerciseEntry;
}>();

const store = useWorkoutStore();
const lastHistorical = store.lastSetForExercise(props.exercise.name);
</script>

<template>
  <article class="exercise-card">
    <header class="exercise-header">
      <div>
        <p class="section-kicker">{{ exercise.muscleGroup }}</p>
        <h3>{{ exercise.name }}</h3>
        <p v-if="lastHistorical" class="muted">
          上次 {{ lastHistorical.weight }}kg x {{ lastHistorical.reps }}
        </p>
      </div>
      <button class="icon-button danger" type="button" aria-label="删除动作" @pointerup.prevent="store.deleteExercise(exercise.id)">
        <Trash2 :size="18" />
      </button>
    </header>

    <div class="set-list">
      <div v-for="(set, index) in exercise.sets" :key="set.id" class="set-row">
        <span class="set-index">{{ index + 1 }}</span>
        <label>
          <small>重量 kg</small>
          <input
            :value="set.weight"
            type="number"
            min="0"
            inputmode="decimal"
            @input="store.updateSet(exercise.id, set.id, { weight: Number(($event.target as HTMLInputElement).value) })"
          />
        </label>
        <label>
          <small>次数</small>
          <input
            :value="set.reps"
            type="number"
            min="0"
            inputmode="numeric"
            @input="store.updateSet(exercise.id, set.id, { reps: Number(($event.target as HTMLInputElement).value) })"
          />
        </label>
        <div class="set-meta">
          <span>{{ formatTime(set.completedAt) }}</span>
          <span v-if="set.isWeightPr || set.isRepsPr || set.isVolumePr" class="pr-badge">
            <Trophy :size="14" />
            PR
          </span>
        </div>
        <button class="icon-button subtle" type="button" aria-label="删除这一组" @pointerup.prevent="store.deleteSet(exercise.id, set.id)">
          <Minus :size="17" />
        </button>
      </div>
    </div>

    <button class="wide-button" type="button" @pointerup.prevent="store.addSet(exercise.id)">
      <Plus :size="20" />
      加一组
    </button>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Plus, Search, TimerReset } from "lucide-vue-next";
import ExerciseCard from "../components/ExerciseCard.vue";
import QuoteHero from "../components/QuoteHero.vue";
import RestTimer from "../components/RestTimer.vue";
import { useWorkoutStore } from "../stores/workout";
import type { ExerciseTemplate, MuscleGroup } from "../types";
import { formatDuration, formatTime, minutesBetween } from "../utils";

const store = useWorkoutStore();
const search = ref("");
const customName = ref("");
const customGroup = ref<MuscleGroup>("自定义");
const templatePage = ref(0);
const exerciseDrawerOpen = ref(false);
const pageSize = 4;

const filteredTemplates = computed(() => {
  const keyword = search.value.trim();
  if (!keyword) return store.templates;
  return store.templates.filter((template) => template.name.includes(keyword) || template.muscleGroup.includes(keyword));
});

const templatePageCount = computed(() => Math.max(1, Math.ceil(filteredTemplates.value.length / pageSize)));

const pagedTemplates = computed(() => {
  if (templatePage.value >= templatePageCount.value) templatePage.value = 0;
  const start = templatePage.value * pageSize;
  return filteredTemplates.value.slice(start, start + pageSize);
});

const activeMinutes = computed(() => {
  if (!store.activeSession) return 0;
  return minutesBetween(store.activeSession.startedAt, store.activeSession.endedAt);
});

const totalSets = computed(() => {
  return store.activeSession?.exercises.reduce((count, exercise) => count + exercise.sets.length, 0) ?? 0;
});

const addTemplate = (template: ExerciseTemplate) => {
  store.addExercise(template);
  search.value = "";
  templatePage.value = 0;
  exerciseDrawerOpen.value = true;
};

const beginWorkout = () => {
  store.startWorkout();
};

const endWorkout = () => {
  store.finishWorkout();
};

const addCustomExercise = () => {
  const name = customName.value.trim() || search.value.trim();
  const template = store.addTemplate(name, customGroup.value);
  if (!template) return;
  store.addExercise(template);
  customName.value = "";
  search.value = "";
  customGroup.value = "自定义";
  templatePage.value = 0;
  exerciseDrawerOpen.value = true;
};

const shiftTemplatePage = (step: number) => {
  templatePage.value = (templatePage.value + step + templatePageCount.value) % templatePageCount.value;
};
</script>

<template>
  <div class="page training-page">
    <QuoteHero />

    <section class="workout-panel">
      <div class="panel-header">
        <div>
          <p class="section-kicker">今日训练</p>
          <h1>{{ store.activeSession ? "正在训练" : "准备开练" }}</h1>
        </div>
        <button
          v-if="!store.activeSession"
          class="primary-action"
          type="button"
          @click="beginWorkout"
        >
          <span class="button-content">
            <TimerReset :size="22" />
            开始训练
          </span>
        </button>
        <button
          v-else
          class="finish-action"
          type="button"
          @click="endWorkout"
        >
          <span class="button-content">
            <CheckCircle2 :size="22" />
            结束
          </span>
        </button>
      </div>

      <div v-if="store.activeSession" class="session-metrics">
        <div>
          <span>开始</span>
          <strong>{{ formatTime(store.activeSession.startedAt) }}</strong>
        </div>
        <div>
          <span>时长</span>
          <strong>{{ formatDuration(activeMinutes) }}</strong>
        </div>
        <div>
          <span>总组数</span>
          <strong>{{ totalSets }}</strong>
        </div>
      </div>
      <p v-else class="empty-copy">点击开始后，时间和训练记录会自动保存。</p>
    </section>

    <RestTimer />

    <section class="add-exercise-panel">
      <div class="search-box">
        <Search :size="19" />
        <input v-model="search" type="search" placeholder="搜索或添加动作" />
      </div>
      <div class="template-pager">
        <button class="page-button" type="button" aria-label="上一页动作" @click="shiftTemplatePage(-1)">
          <ChevronLeft :size="18" />
        </button>
        <span>动作 {{ templatePage + 1 }} / {{ templatePageCount }}</span>
        <button class="page-button" type="button" aria-label="下一页动作" @click="shiftTemplatePage(1)">
          <ChevronRight :size="18" />
        </button>
      </div>
      <div class="template-grid">
        <button
          v-for="template in pagedTemplates"
          :key="template.id"
          class="template-chip"
          type="button"
          @click="addTemplate(template)"
        >
          <span>{{ template.name }}</span>
          <small>{{ template.muscleGroup }} · {{ template.defaultWeight }}kg x {{ template.defaultReps }}</small>
        </button>
      </div>
      <form class="custom-exercise" @submit.prevent="addCustomExercise">
        <input v-model="customName" type="text" :placeholder="search.trim() ? `添加“${search.trim()}”` : '自定义动作名称'" />
        <select v-model="customGroup" aria-label="选择部位">
          <option>胸</option>
          <option>背</option>
          <option>腿</option>
          <option>肩</option>
          <option>手臂</option>
          <option>核心</option>
          <option>有氧</option>
          <option>自定义</option>
        </select>
        <button class="icon-button" type="button" aria-label="添加自定义动作" @click="addCustomExercise">
          <Plus :size="20" />
        </button>
      </form>
    </section>

    <section
      v-if="store.activeSession?.exercises.length"
      class="exercise-drawer"
      :class="{ collapsed: !exerciseDrawerOpen }"
      aria-label="已添加动作"
    >
      <button class="drawer-handle" type="button" @click="exerciseDrawerOpen = !exerciseDrawerOpen">
        <span>已添加 {{ store.activeSession.exercises.length }} 个动作</span>
        <ChevronDown v-if="exerciseDrawerOpen" :size="20" />
        <ChevronUp v-else :size="20" />
      </button>
      <div class="exercise-drawer-body">
        <ExerciseCard v-for="exercise in store.activeSession.exercises" :key="exercise.id" :exercise="exercise" />
      </div>
    </section>
  </div>
</template>

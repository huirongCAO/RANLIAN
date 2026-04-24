<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { ChevronDown, ChevronUp, Dumbbell, Trash2 } from "lucide-vue-next";
import { useWorkoutStore } from "../stores/workout";
import { formatDate, formatDuration, formatTime, minutesBetween } from "../utils";

const store = useWorkoutStore();
const expanded = ref<string | null>(null);
const swipeStartX = reactive<Record<string, number>>({});
const swipeOffset = reactive<Record<string, number>>({});
const didSwipe = reactive<Record<string, boolean>>({});

const stats = computed(() => {
  return store.sortedSessions.map((session) => {
    const setCount = session.exercises.reduce((count, exercise) => count + exercise.sets.length, 0);
    const volume = session.exercises.reduce(
      (sum, exercise) => sum + exercise.sets.reduce((setSum, set) => setSum + set.weight * set.reps, 0),
      0,
    );
    return {
      session,
      setCount,
      volume,
      duration: minutesBetween(session.startedAt, session.endedAt),
    };
  });
});

const startSwipe = (sessionId: string, event: PointerEvent) => {
  swipeStartX[sessionId] = event.clientX;
  didSwipe[sessionId] = false;
};

const moveSwipe = (sessionId: string, event: PointerEvent) => {
  const start = swipeStartX[sessionId];
  if (!start) return;
  const delta = Math.min(0, event.clientX - start);
  if (Math.abs(delta) > 8) didSwipe[sessionId] = true;
  swipeOffset[sessionId] = Math.max(-92, delta);
};

const endSwipe = (sessionId: string) => {
  swipeOffset[sessionId] = (swipeOffset[sessionId] ?? 0) < -46 ? -92 : 0;
  swipeStartX[sessionId] = 0;
};

const toggleDetail = (sessionId: string) => {
  if (didSwipe[sessionId]) {
    endSwipe(sessionId);
    didSwipe[sessionId] = false;
    return;
  }
  if ((swipeOffset[sessionId] ?? 0) < 0) {
    swipeOffset[sessionId] = 0;
    return;
  }
  expanded.value = expanded.value === sessionId ? null : sessionId;
};

const confirmDeleteSession = (sessionId: string) => {
  if (!window.confirm("删除这条训练记录？这个操作不能撤销。")) {
    swipeOffset[sessionId] = 0;
    return;
  }
  store.deleteSession(sessionId);
  if (expanded.value === sessionId) expanded.value = null;
};
</script>

<template>
  <div class="page">
    <header class="simple-header">
      <p class="section-kicker">训练历史</p>
      <h1>每一次都算数</h1>
    </header>

    <section v-if="stats.length" class="history-list">
      <article v-for="item in stats" :key="item.session.id" class="history-card">
        <button class="swipe-delete" type="button" @pointerup.stop.prevent="confirmDeleteSession(item.session.id)">
          <Trash2 :size="20" />
          删除
        </button>
        <div
          class="history-slide"
          :style="{ transform: `translateX(${swipeOffset[item.session.id] ?? 0}px)` }"
          @pointerdown="startSwipe(item.session.id, $event)"
          @pointermove="moveSwipe(item.session.id, $event)"
          @pointerup="endSwipe(item.session.id)"
          @pointercancel="endSwipe(item.session.id)"
        >
          <button class="history-summary" type="button" @pointerup.stop.prevent="toggleDetail(item.session.id)">
            <div class="history-icon">
              <Dumbbell :size="20" />
            </div>
            <div>
              <h2>{{ formatDate(item.session.date) }}</h2>
              <p>
                {{ formatTime(item.session.startedAt) }} - {{ formatTime(item.session.endedAt) }}
              </p>
            </div>
            <div class="history-numbers">
              <strong>{{ item.setCount }} 组</strong>
              <span>{{ formatDuration(item.duration) }}</span>
            </div>
            <ChevronUp v-if="expanded === item.session.id" :size="20" />
            <ChevronDown v-else :size="20" />
          </button>

          <div v-if="expanded === item.session.id" class="history-detail">
            <div class="metric-strip">
              <div>
                <span>动作</span>
                <strong>{{ item.session.exercises.length }}</strong>
              </div>
              <div>
                <span>容量</span>
                <strong>{{ item.volume }} kg</strong>
              </div>
            </div>
            <div v-for="exercise in item.session.exercises" :key="exercise.id" class="history-exercise">
              <h3>{{ exercise.name }}</h3>
              <div class="mini-set-list">
                <span v-for="(set, index) in exercise.sets" :key="set.id">
                  {{ index + 1 }}. {{ set.weight }}kg x {{ set.reps }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <section v-else class="quiet-card tall">
      <h2>还没有历史记录</h2>
      <p>完成第一场训练后，这里会按日期保存开始时间、结束时间、动作和每组数据。</p>
    </section>
  </div>
</template>

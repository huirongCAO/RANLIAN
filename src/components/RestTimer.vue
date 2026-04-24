<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { Pause, Play, RotateCcw } from "lucide-vue-next";
import { useWorkoutStore } from "../stores/workout";

const store = useWorkoutStore();
const remaining = ref(store.settings.restSeconds);
const running = ref(false);
const customMinutes = ref(Math.floor(store.settings.restSeconds / 60));
const customSeconds = ref(store.settings.restSeconds % 60);
let timer: number | undefined;

const display = computed(() => {
  const minutes = Math.floor(remaining.value / 60).toString().padStart(2, "0");
  const seconds = (remaining.value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
});

const stop = () => {
  running.value = false;
  if (timer) window.clearInterval(timer);
  timer = undefined;
};

const start = () => {
  if (running.value) return;
  running.value = true;
  timer = window.setInterval(() => {
    if (remaining.value <= 1) {
      remaining.value = 0;
      stop();
      store.randomQuote("set");
      return;
    }
    remaining.value -= 1;
  }, 1000);
};

const reset = () => {
  stop();
  remaining.value = store.settings.restSeconds;
};

const syncCustomTime = () => {
  const minutes = Number.isFinite(customMinutes.value) ? customMinutes.value : 0;
  const seconds = Number.isFinite(customSeconds.value) ? customSeconds.value : 0;
  const nextSeconds = Math.max(1, Math.min(20 * 60 + 59, minutes * 60 + seconds));
  store.settings.restSeconds = nextSeconds;
  if (!running.value) remaining.value = nextSeconds;
  store.persist();
};

watch(
  () => store.settings.restSeconds,
  (seconds) => {
    customMinutes.value = Math.floor(seconds / 60);
    customSeconds.value = seconds % 60;
    if (!running.value) remaining.value = seconds;
  },
);

watch([customMinutes, customSeconds], syncCustomTime);

onBeforeUnmount(stop);
</script>

<template>
  <section class="timer-card" aria-label="组间休息计时器">
    <div>
      <p class="section-kicker">组间休息</p>
      <strong>{{ display }}</strong>
    </div>
    <div class="timer-custom">
      <label>
        <span>分</span>
        <input v-model.number="customMinutes" type="number" min="0" max="20" inputmode="numeric" pattern="[0-9]*" />
      </label>
      <label>
        <span>秒</span>
        <input v-model.number="customSeconds" type="number" min="0" max="59" inputmode="numeric" pattern="[0-9]*" />
      </label>
    </div>
    <div class="timer-actions">
      <button class="icon-button" type="button" :aria-label="running ? '暂停计时' : '开始计时'" @pointerup.prevent="running ? stop() : start()">
        <Pause v-if="running" :size="20" />
        <Play v-else :size="20" />
      </button>
      <button class="icon-button" type="button" aria-label="重置计时" @pointerup.prevent="reset">
        <RotateCcw :size="20" />
      </button>
    </div>
  </section>
</template>

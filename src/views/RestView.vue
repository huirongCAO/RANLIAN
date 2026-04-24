<script setup lang="ts">
import { computed, ref } from "vue";
import { Activity, CalendarCheck, Moon } from "lucide-vue-next";
import { useWorkoutStore } from "../stores/workout";
import { formatDate, todayKey } from "../utils";

const store = useWorkoutStore();
const cursor = ref(new Date());

const monthTitle = computed(() =>
  new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
  }).format(cursor.value),
);

const calendarDays = computed(() => {
  const year = cursor.value.getFullYear();
  const month = cursor.value.getMonth();
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = todayKey(date);
    return {
      key,
      day: date.getDate(),
      inMonth: date.getMonth() === month,
      isToday: key === todayKey(),
      trained: store.trainingDateSet.has(key),
    };
  });
});

const restDays = computed(() => {
  if (!store.lastTrainingDate) return null;
  const last = new Date(`${store.lastTrainingDate}T12:00:00`);
  const now = new Date(`${todayKey()}T12:00:00`);
  return Math.max(0, Math.floor((now.getTime() - last.getTime()) / 86400000));
});

const dailyPick = (items: string[], salt = 0) => {
  const key = todayKey();
  const seed = [...key].reduce((sum, char) => sum + char.charCodeAt(0), salt);
  return items[seed % items.length];
};

const advice = computed(() => {
  if (restDays.value === null) {
    return dailyPick([
      "今天先定一个小目标：完成一次记录。",
      "从一场训练开始，休息日历会慢慢长出来。",
      "先开练，再复盘。第一条记录最重要。",
      "今天不求完美，只求把训练开始和结束记清楚。",
    ]);
  }

  if (restDays.value === 0) {
    return dailyPick(
      [
        "今天已经训练，补水、拉伸和睡眠都算完成度。",
        "训练日打卡完成，晚上把恢复做好。",
        "今天别再硬冲大重量，把身体交给恢复。",
        "已经练过了，剩下的任务是吃好睡好。",
      ],
      7,
    );
  }

  if (restDays.value === 1) {
    return dailyPick(
      [
        "休息 1 天很正常，酸痛轻的话可以安排轻训练。",
        "今天适合活动关节，给下一练留力。",
        "恢复刚刚开始，别急着把自己榨干。",
        "如果睡眠不错，明天可以安排主训练。",
      ],
      13,
    );
  }

  if (restDays.value <= 3) {
    return dailyPick(
      [
        "恢复窗口不错，下一练可以开始排进日程。",
        "身体应该缓过来了，今天适合做一次低门槛启动。",
        "别让休息变成断档，安排一个你能完成的训练。",
        "状态一般也可以练，先从热身和第一组开始。",
      ],
      19,
    );
  }

  return dailyPick(
    [
      "已经休息多天，今天适合安排一次复训。",
      "别追求满血回归，先找回训练节奏。",
      "从轻重量开始，把动作和记录重新接上。",
      "休息够了，今天给自己一个重新启动的信号。",
    ],
    29,
  );
});

const shiftMonth = (step: number) => {
  const next = new Date(cursor.value);
  next.setMonth(next.getMonth() + step);
  cursor.value = next;
};
</script>

<template>
  <div class="page">
    <header class="simple-header">
      <p class="section-kicker">休息规划</p>
      <h1>练与不练，都要有数</h1>
    </header>

    <section class="rest-summary-grid">
      <article class="summary-card">
        <CalendarCheck :size="22" />
        <span>本周训练</span>
        <strong>{{ store.weekTrainingCount }} 次</strong>
      </article>
      <article class="summary-card">
        <Moon :size="22" />
        <span>已休息</span>
        <strong>{{ restDays === null ? "--" : `${restDays} 天` }}</strong>
      </article>
    </section>

    <section class="advice-card">
      <Activity :size="22" />
      <div>
        <p class="section-kicker">今日建议</p>
        <strong>{{ advice }}</strong>
        <span v-if="store.lastTrainingDate">上次训练：{{ formatDate(store.lastTrainingDate) }}</span>
      </div>
    </section>

    <section class="calendar-card">
      <div class="calendar-header">
        <button class="month-button" type="button" @click="shiftMonth(-1)">上月</button>
        <h2>{{ monthTitle }}</h2>
        <button class="month-button" type="button" @click="shiftMonth(1)">下月</button>
      </div>
      <div class="week-row">
        <span>日</span>
        <span>一</span>
        <span>二</span>
        <span>三</span>
        <span>四</span>
        <span>五</span>
        <span>六</span>
      </div>
      <div class="calendar-grid">
        <div
          v-for="day in calendarDays"
          :key="day.key"
          class="day-cell"
          :class="{ muted: !day.inMonth, today: day.isToday, trained: day.trained }"
        >
          <span>{{ day.day }}</span>
          <small>{{ day.trained ? "训练" : day.inMonth ? "休" : "" }}</small>
        </div>
      </div>
    </section>
  </div>
</template>

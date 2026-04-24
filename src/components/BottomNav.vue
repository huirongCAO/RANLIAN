<script setup lang="ts">
import { CalendarDays, Dumbbell, History } from "lucide-vue-next";

const links = [
  { to: "/", label: "训练", icon: Dumbbell },
  { to: "/history", label: "历史", icon: History },
  { to: "/rest", label: "休息", icon: CalendarDays },
];
</script>

<template>
  <nav class="bottom-nav" aria-label="主导航">
    <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-item">
      <component :is="link.icon" :size="22" aria-hidden="true" />
      <span>{{ link.label }}</span>
    </RouterLink>
  </nav>
</template>

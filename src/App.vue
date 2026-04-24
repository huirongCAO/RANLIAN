<script setup lang="ts">
import { onMounted } from "vue";
import BottomNav from "./components/BottomNav.vue";
import { useWorkoutStore } from "./stores/workout";

const store = useWorkoutStore();

onMounted(() => {
  store.hydrate();
});
</script>

<template>
  <main class="app-shell">
    <RouterView />
    <BottomNav />
  </main>
</template>

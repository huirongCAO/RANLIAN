<script setup lang="ts">
import { RefreshCcw } from "lucide-vue-next";
import { useWorkoutStore } from "../stores/workout";

const store = useWorkoutStore();
</script>

<template>
  <section class="quote-hero" aria-label="精神氮泵">
    <div class="quote-topline">
      <span>精神氮泵</span>
    </div>
    <p class="quote-text">{{ store.currentQuote.content }}</p>
    <div class="quote-actions">
      <button class="pill-button light" type="button" @pointerup.prevent="store.randomQuote('any')">
        <RefreshCcw :size="17" />
        换一句
      </button>
    </div>
  </section>
</template>

import { createRouter, createWebHistory } from "vue-router";
import TrainingView from "./views/TrainingView.vue";
import HistoryView from "./views/HistoryView.vue";
import RestView from "./views/RestView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "training", component: TrainingView },
    { path: "/history", name: "history", component: HistoryView },
    { path: "/rest", name: "rest", component: RestView },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

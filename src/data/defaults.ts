import type { ExerciseTemplate, Quote, UserSettings } from "../types";

export const defaultSettings: UserSettings = {
  weightUnit: "kg",
  restSeconds: 90,
};

export const defaultQuotes: Quote[] = [
  { id: "q-1", content: "别等状态来了，先开始，状态会追上你。", favorite: false, scene: "start" },
  { id: "q-2", content: "今天的重量，会变成明天的底气。", favorite: false, scene: "any" },
  { id: "q-3", content: "再来一组，你和昨天的差距就在这里。", favorite: false, scene: "set" },
  { id: "q-4", content: "肌肉不会记住借口，只会记住次数。", favorite: false, scene: "set" },
  { id: "q-5", content: "训练结束不是放松，是升级完成。", favorite: false, scene: "finish" },
  { id: "q-6", content: "你不是在消耗体力，你是在锻造秩序。", favorite: false, scene: "any" },
  { id: "q-7", content: "最后两次，最像你真正想成为的样子。", favorite: false, scene: "set" },
  { id: "q-8", content: "把手机放稳，把动作做满，把自己练硬。", favorite: false, scene: "start" },
  { id: "q-9", content: "休息是计划的一部分，放弃不是。", favorite: false, scene: "finish" },
  { id: "q-10", content: "别偷次数，你的身体会知道答案。", favorite: false, scene: "any" },
];

export const defaultTemplates: ExerciseTemplate[] = [
  { id: "tpl-1", name: "卧推", muscleGroup: "胸", defaultReps: 8, defaultWeight: 40 },
  { id: "tpl-2", name: "上斜哑铃卧推", muscleGroup: "胸", defaultReps: 10, defaultWeight: 16 },
  { id: "tpl-3", name: "高位下拉", muscleGroup: "背", defaultReps: 10, defaultWeight: 45 },
  { id: "tpl-4", name: "坐姿划船", muscleGroup: "背", defaultReps: 10, defaultWeight: 40 },
  { id: "tpl-5", name: "深蹲", muscleGroup: "腿", defaultReps: 8, defaultWeight: 50 },
  { id: "tpl-6", name: "腿举", muscleGroup: "腿", defaultReps: 12, defaultWeight: 80 },
  { id: "tpl-7", name: "肩推", muscleGroup: "肩", defaultReps: 10, defaultWeight: 20 },
  { id: "tpl-8", name: "侧平举", muscleGroup: "肩", defaultReps: 12, defaultWeight: 6 },
  { id: "tpl-9", name: "杠铃弯举", muscleGroup: "手臂", defaultReps: 10, defaultWeight: 20 },
  { id: "tpl-10", name: "平板支撑", muscleGroup: "核心", defaultReps: 60, defaultWeight: 0 },
];

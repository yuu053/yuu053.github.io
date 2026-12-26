import csv from "../../public/assets/sponza-bistro/runs.csv?raw";
import { readRows, fiveRuns } from "./measurements";

const runs = readRows(csv);
const conditions = [
  { scene: "hall", name: "Sponza", methods: ["CORTAO", "GTAO", "SSAO", "Off"] },
  { scene: "bistro", name: "Bistro（看板・48灯）", methods: ["Off"] },
];

export const comparisons = conditions.flatMap(({scene, name, methods}) => methods.map(method => {
  const selected = runs.filter(run => run.scene === scene && run.aoMode === method);
  const before = fiveRuns(selected.filter(run => run.version === "baseline"));
  const after = fiveRuns(selected.filter(run => run.version === "final"));
  const series = (label: string, key: string) => ({ label, before: before(key), after: after(key) });
  const total = series("シーン全体", "sceneMedianMs");
  const depth = series("深度描画", "depthMedianMs");
  const opaque = series("不透明材質", "opaqueMedianMs");
  const second = scene === "bistro" ? series("描画準備", "prepareMedianMs") : depth;
  const last = method === "Off" ? opaque : series(method, "aoMedianMs");
  return {
    name, method, total, depth, opaque, rows: [total, second, last],
    p95: series("p95", "sceneP95Ms"),
    saving: 100 * (total.before - total.after) / total.before,
  };
}));

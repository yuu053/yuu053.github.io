import rawRuns from "../../public/assets/sponza-ao/runs.csv?raw";
import rawFrames from "../../public/assets/sponza-ao/frames.csv?raw";

export const methods = ["Off", "SSAO", "GTAO", "CORTAO"] as const;
export type Method = typeof methods[number];
export const methodName = (method: Method) => method === "Off" ? "AOなし" : method;

// この2つのCSVは列名付きで、セル内のカンマや引用符を含まない公開計測データ。
function readRows(csv: string) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const keys = header.split(",");
  return lines.map((line) => Object.fromEntries(line.split(",").map((value, i) => [keys[i], value])));
}

export const runs = readRows(rawRuns).map((row) => ({
  run: Number(row.run), method: row.method, frames: Number(row.frames),
  prepare: Number(row.prepare_ms), main: Number(row.main_ms), filter: Number(row.filter_ms),
  ao: Number(row.ao_ms), scene: Number(row.scene_gpu_ms),
}));

export const frames = readRows(rawFrames).map((row) => ({
  run: Number(row.run), method: row.method, frame: Number(row.frame),
  ao: Number(row.ao_ms), scene: Number(row.scene_gpu_ms),
}));

export function median(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export const summary = methods.map((method) => {
  const samples = runs.filter((row) => row.method === method);
  return { method, ao: median(samples.map((row) => row.ao)), scene: median(samples.map((row) => row.scene)) };
});

export function runTableRows(metric: "ao" | "scene") {
  const runIds = [...new Set(runs.map(row => row.run))].sort((a, b) => a - b);
  return runIds.map(id => {
    const values = methods.map(method => {
      const run = runs.find(row => row.run === id && row.method === method);
      if (!run) throw new Error(`計測CSVに ${id}回目の${method}がありません。`);
      return run[metric].toFixed(3);
    });
    return [id + "回目", ...values];
  });
}

export const firstCortaoFrames = frames.filter(frame => frame.run === 1 && frame.method === "CORTAO");
const sceneTimes = firstCortaoFrames.map(frame => frame.scene).sort((a, b) => a - b);
const mean = sceneTimes.reduce((sum, value) => sum + value, 0) / sceneTimes.length;
const p95 = sceneTimes[Math.ceil(0.95 * sceneTimes.length) - 1];
export const firstCortaoStats = [
  ["平均", mean.toFixed(3)], ["中央値", median(sceneTimes).toFixed(3)], ["p95（nearest-rank）", p95.toFixed(3)],
];

export const aoChart = {
  title: "AOパスのGPU時間",
  unit: "ms",
  rows: summary.map((row) => ({ label: methodName(row.method), value: row.ao })),
  max: 1.5, step: 0.5, digits: 3,
  conditions: "Radeon RX 7700 XT · 1920 × 1080 · 各方式5回の中央値",
  source: "assets/sponza-ao/runs.csv",
};

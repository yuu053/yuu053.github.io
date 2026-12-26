import timings from "../../public/assets/syfengine/gtao-gpu-runs.csv?raw";
import variants from "../../public/assets/syfengine/gtao-shader-variants.csv?raw";
import images from "../../public/assets/syfengine/gtao-images.csv?raw";
import { readRows, fiveRuns } from "./measurements";

const runs = readRows(timings);
const captures = readRows(images);

// 図と比較表で同じシェーダーの寸法、共有メモリの宣言量、走行中央値を使う。
export const tiles = readRows(variants).map(shader => {
  const { experiment } = shader;
  const stats = fiveRuns(runs.filter(run => run.variant === experiment));
  const image = captures.find(row => row.variant === experiment);
  if (!image) throw new Error("GTAO比較画像の記録がありません");
  const [shape, precision] = experiment.split("-");
  const [width, height] = shape.split("x").map(Number);
  const input = Number(shader.tile_entries);
  if ((width + 2) * (height + 2) !== input || width * height !== Number(shader.threads)) {
    throw new Error(`GTAOのタイル寸法と外周の要素数を確認してください: ${experiment}`);
  }
  return {
    width, height, input, precision, label: shape.replace("x", "×"),
    bytes: Number(shader.declared_shared_bytes),
    filter: stats("filter_median_ms").toFixed(4),
    ao: stats("ao_median_ms").toFixed(4),
    scene: stats("scene_median_ms").toFixed(4),
    difference: experiment === "8x8-fp32" ? "基準" : image.different,
  };
});

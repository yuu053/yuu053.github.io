import source from "../../public/assets/syfengine/bistro-play.csv?raw";
import { fiveRuns, readRows } from "./measurements";

// Bistro 全景。看板だけを描くシェーダーの計測とは別の20走行。
const rows = readRows(source);
export const bistroViews = ["Scene", "Play"].map(view => {
  function summarize(phase: "before" | "after") {
    const value = fiveRuns(rows.filter(row => row.view === view.toLowerCase() && row.phase === phase));
    return { fps: value("fps"), p95: value("p95Ms"), p99: value("p99Ms"), watts: value("boardW") };
  }
  return { view, before: summarize("before"), after: summarize("after") };
});

// 掲載用の計測CSVはヘッダー付き。セル内のカンマや引用符は含まない。
export function readRows(csv: string) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const keys = header.split(",");
  return lines.map(line => {
    const values = line.split(",");
    if (values.length !== keys.length) throw new Error("計測データの列数が一致しません");
    return Object.fromEntries(keys.map((key, index) => [key, values[index]]));
  });
}

export function median(values: number[]) {
  if (!values.length || !values.every(Number.isFinite)) throw new Error("計測値が不足しています");
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// 計測条件ごとに各走行の代表値を同じ重みで集計する。
export function fiveRuns(rows: Record<string, string>[]) {
  if (rows.length !== 5 || new Set(rows.map(r => r.run)).size !== 5) throw new Error("5走行の組を確認してください");
  return (column: string) => median(rows.map(row => Number(row[column] || NaN)));
}

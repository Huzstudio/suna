export type ChartSeries = {
  label: string;
  values: readonly (number | null)[];
  color?: string;
  dashed?: boolean;
};
export type Segment = { start: number; end: number; value: number };
export type Sample = { index: number; start: number; end: number };

// Keep independent baselines on either side of zero. Missing cells never move a baseline.
export function layoutSeries(series: readonly ChartSeries[], count: number, stacked: boolean) {
  const positive = Array<number>(count).fill(0);
  const negative = Array<number>(count).fill(0);
  return series.map(({ values }) =>
    Array.from({ length: count }, (_, i): Segment | null => {
      const value = values[i];
      if (typeof value !== "number" || !Number.isFinite(value)) return null;
      const totals = value < 0 ? negative : positive;
      const start = stacked ? totals[i] : 0;
      const end = start + value;
      if (!Number.isFinite(end)) return null;
      totals[i] = end;
      return { start, end, value };
    }),
  );
}

// Break paths at missing points and split an area where its thickness changes sign.
// Each side of a signed stack tapers to its own baseline at the crossing.
export function paths(points: readonly (Segment | null)[], area: boolean, stacked: boolean) {
  const parts: Sample[][] = [];
  let run: Sample[] = [];
  points.forEach((cell, index) => {
    if (!cell) {
      run = [];
      return;
    }
    const prev = points[index - 1];
    if (area && prev && prev.value < 0 !== cell.value < 0) {
      const ratio = Math.abs(prev.value) / (Math.abs(prev.value) + Math.abs(cell.value));
      const at = index - 1 + ratio;
      const join = (base: number) => ({ index: at, start: base, end: base });
      run.push(join(stacked ? prev.start : 0));
      run = [join(stacked ? cell.start : 0)];
      parts.push(run);
    }
    if (!run.length) parts.push(run);
    run.push({ index, start: cell.start, end: cell.end });
  });
  return parts;
}

export interface Observation { date: string; value: number }
export interface AnomalyResult { observed: number; expected: number; difference: number; percentDifference: number | null; madScore: number; severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; method: 'MEDIAN_MAD'; baselineCount: number }

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : ((sorted[mid - 1]! + sorted[mid]!) / 2);
}

export function detectMadAnomaly(baseline: Observation[], current: number, threshold = 3.5): AnomalyResult | null {
  const values = baseline.map(x => x.value).filter(Number.isFinite);
  if (values.length < 7 || !Number.isFinite(current)) return null;
  const center = median(values);
  const mad = median(values.map(value => Math.abs(value - center)));
  const scale = mad === 0 ? Math.max(Math.abs(center) * 0.01, 0.01) : 1.4826 * mad;
  const score = (current - center) / scale;
  if (score < threshold) return null;
  const pct = center === 0 ? null : ((current - center) / Math.abs(center)) * 100;
  const severity = score >= 10 ? 'CRITICAL' : score >= 7 ? 'HIGH' : score >= 5 ? 'MEDIUM' : 'LOW';
  return { observed: current, expected: center, difference: current - center, percentDifference: pct, madScore: score, severity, method: 'MEDIAN_MAD', baselineCount: values.length };
}

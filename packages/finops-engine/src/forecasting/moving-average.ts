export interface ForecastPoint { period: string; actual: number; predicted: number; lower: number; upper: number }
export interface ForecastResult { periods: Array<{ period: string; predicted: number; lower: number; upper: number }>; model: 'WEIGHTED_MOVING_AVERAGE'; observations: number; backtestMae: number | null; confidence: 'LOW' | 'MEDIUM' | 'HIGH' }

/** Forecast monthly totals using a weighted trailing mean; error bands use backtest absolute errors. */
export function forecastMonthly(values: number[], horizon = 3, window = 3): ForecastResult | null {
  const history = values.filter(value => Number.isFinite(value) && value >= 0);
  if (history.length < 3 || horizon < 1 || window < 2) return null;
  const width = Math.min(window, history.length);
  const weighted = (items: number[]) => items.reduce((sum, value, index) => sum + value * (index + 1), 0) / (items.length * (items.length + 1) / 2);
  const errors: number[] = [];
  for (let i = width; i < history.length; i++) errors.push(Math.abs(history[i]! - weighted(history.slice(i - width, i))));
  let series = [...history];
  const periods = Array.from({ length: horizon }, (_, index) => {
    const predicted = weighted(series.slice(-width));
    const band = errors.length ? errors.reduce((a, b) => a + b, 0) / errors.length * 1.96 : predicted * 0.3;
    series.push(predicted);
    return { period: `t+${index + 1}`, predicted, lower: Math.max(0, predicted - band), upper: predicted + band };
  });
  return { periods, model: 'WEIGHTED_MOVING_AVERAGE', observations: history.length, backtestMae: errors.length ? errors.reduce((a, b) => a + b, 0) / errors.length : null, confidence: history.length >= 12 ? 'HIGH' : history.length >= 6 ? 'MEDIUM' : 'LOW' };
}

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { budgetUtilization, fromMinorUnits, monthOverMonth, sumMoney, toMinorUnits } from './calculations/money.js';
import { detectMadAnomaly } from './anomalies/mad.js';
import { forecastMonthly } from './forecasting/moving-average.js';

describe('money arithmetic', () => {
  it('uses exact minor units for sum and decimal parse', () => {
    assert.equal(toMinorUnits('0.10') + toMinorUnits('0.20'), 30n);
    assert.equal(sumMoney(['0.10', '0.20', '-0.05']), '0.25');
    assert.equal(fromMinorUnits(-550n), '-5.50');
  });
  it('handles zero denominators without fabricated percentages', () => {
    assert.equal(monthOverMonth('10', '0'), null);
    assert.equal(budgetUtilization('20', '0'), null);
    assert.equal(budgetUtilization('20', '40'), 50);
  });
});

describe('statistical analysis', () => {
  it('detects a high outlier from a sufficient MAD baseline', () => {
    const baseline = Array.from({ length: 10 }, (_, i) => ({ date: `2026-01-${i + 1}`, value: 100 + (i % 2) }));
    assert.equal(detectMadAnomaly(baseline, 140)?.method, 'MEDIAN_MAD');
    assert.equal(detectMadAnomaly(baseline.slice(0, 6), 140), null);
  });
  it('forecasts from observations and reports backtest confidence', () => {
    const result = forecastMonthly([100, 110, 120, 130, 140], 2);
    assert.ok(result);
    assert.equal(result?.periods.length, 2);
    assert.equal(result?.model, 'WEIGHTED_MOVING_AVERAGE');
    assert.equal(forecastMonthly([40, 50]), null);
  });
});

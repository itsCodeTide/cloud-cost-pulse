# FinOps calculation methods

## Cost values

Store provider billed, effective, and list cost separately as exact decimal values, with source and billing currencies. Do not add all cost metrics together. Credits and refunds remain signed source records. A dashboard must state which metric it aggregates.

## Month over month

`((current comparable-period spend - previous comparable-period spend) / abs(previous comparable-period spend)) * 100`. Return no percentage when the previous spend is zero or unavailable. Compare the same number of elapsed days for partial months.

## Budgets

`applicable actual spend / applicable budget * 100`. The denominator and date filter must match budget scope and cadence. Thresholds are stored per budget.

## Forecast

The initial engine uses a weighted moving average over trailing observations. Backtest mean absolute error is calculated where earlier holdout observations exist. Prediction intervals use 1.96 times backtest MAE; with insufficient errors, a broad provisional band is shown and confidence is LOW. Fewer than three valid observations produces no forecast.

## Anomalies

The initial engine calculates the median baseline and robust z-score `(current - median) / (1.4826 * MAD)`. It requires seven historical observations. A zero MAD uses a small scale floor. The engine emits evidence, baseline count, method and severity; production must additionally exclude incomplete billing periods.

## Savings

No savings estimate should be presented without a resource/provider evidence source and a documented assumption. Fixed percentages are not evidence. Current recommendation logic in the legacy app is being retired as provider-backed evidence becomes available.

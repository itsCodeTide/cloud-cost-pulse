/** Integer minor-unit arithmetic avoids binary floating point for currency. */
export function toMinorUnits(amount: string | number, precision = 2): bigint {
  const raw = String(amount).trim();
  if (!/^-?\d+(\.\d+)?$/.test(raw)) throw new Error('Invalid decimal amount');
  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [whole, fraction = ''] = unsigned.split('.');
  if (fraction.length > precision && /[1-9]/.test(fraction.slice(precision))) throw new Error('Amount exceeds currency precision');
  const minor = BigInt(whole) * 10n ** BigInt(precision) + BigInt((fraction.slice(0, precision) + '0'.repeat(precision)).slice(0, precision) || '0');
  return negative ? -minor : minor;
}

export function fromMinorUnits(value: bigint, precision = 2): string {
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const factor = 10n ** BigInt(precision);
  const whole = abs / factor;
  const fraction = String(abs % factor).padStart(precision, '0');
  return `${negative ? '-' : ''}${whole}${precision ? `.${fraction}` : ''}`;
}

export function sumMoney(values: Array<string | number>): string {
  return fromMinorUnits(values.reduce((sum, value) => sum + toMinorUnits(value), 0n));
}

export function monthOverMonth(current: string | number, previous: string | number): number | null {
  const now = Number(current), before = Number(previous);
  if (!Number.isFinite(now) || !Number.isFinite(before) || before === 0) return null;
  return ((now - before) / Math.abs(before)) * 100;
}

export function budgetUtilization(actual: string | number, budget: string | number): number | null {
  const spend = Number(actual), cap = Number(budget);
  if (!Number.isFinite(spend) || !Number.isFinite(cap) || cap <= 0) return null;
  return (spend / cap) * 100;
}

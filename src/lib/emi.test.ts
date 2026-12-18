import { describe, expect, it } from 'vitest';
import { calculateEmi } from './emi';

describe('calculateEmi', () => {
  it('calculates a standard loan', () => {
    const result = calculateEmi(1_000_000, 10, 240);
    expect(result.monthlyEmi).toBeCloseTo(9650.22, 2);
    expect(result.totalPayment).toBeCloseTo(result.monthlyEmi * 240, 8);
  });

  it('handles a zero interest rate', () => {
    const result = calculateEmi(120_000, 0, 12);
    expect(result.monthlyEmi).toBe(10_000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(120_000);
  });

  it.each([
    [0, 10, 12], [-1, 10, 12], [Number.NaN, 10, 12], [1, 101, 12],
    [1, 10, 0], [1, 10, 1.5], [1, 10, 361], [1_000_000_001, 10, 12],
  ])('rejects invalid inputs %s, %s, %s', (principal, rate, months) => {
    expect(() => calculateEmi(principal, rate, months)).toThrow(RangeError);
  });
});

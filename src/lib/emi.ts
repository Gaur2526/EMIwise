export type EmiResult = {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
};

export const MAX_PRINCIPAL = 1_000_000_000;
export const MAX_TENURE_MONTHS = 360;

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number,
): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0 || principal > MAX_PRINCIPAL) {
    throw new RangeError(`Principal must be greater than 0 and at most ${MAX_PRINCIPAL}.`);
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    throw new RangeError('Annual interest rate must be between 0 and 100.');
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0 || tenureMonths > MAX_TENURE_MONTHS) {
    throw new RangeError(`Tenure must be a positive whole number up to ${MAX_TENURE_MONTHS} months.`);
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  // At zero interest, the standard formula divides by zero, so principal is split evenly.
  const monthlyEmi = monthlyRate === 0
    ? principal / tenureMonths
    : principal * monthlyRate * (1 + monthlyRate) ** tenureMonths
      / ((1 + monthlyRate) ** tenureMonths - 1);
  const totalPayment = monthlyEmi * tenureMonths;

  return {
    principal,
    annualRatePercent,
    tenureMonths,
    monthlyEmi,
    totalInterest: totalPayment - principal,
    totalPayment,
  };
}

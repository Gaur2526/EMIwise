import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EmiCalculator from './EmiCalculator';

describe('EmiCalculator', () => {
  it('shows validation messages and clears the result for invalid input', async () => {
    render(<EmiCalculator />);
    const amount = screen.getByLabelText('Loan amount');
    fireEvent.change(amount, { target: { value: '-1' } });
    expect(await screen.findByText('Enter a loan amount greater than 0.')).toBeInTheDocument();
    expect(amount).toHaveAttribute('aria-invalid', 'true');
    expect(await screen.findByText('Enter valid loan details to see your estimate.')).toBeInTheDocument();
  });

  it('updates results and calls back with calculated values', async () => {
    const onCalculate = vi.fn();
    render(<EmiCalculator defaultAmount={120_000} defaultRate={0} defaultTenureMonths={12} onCalculate={onCalculate} />);
    expect(await screen.findByText('₹10,000.00', { exact: false }, { timeout: 2000 })).toBeInTheDocument();
    expect(onCalculate).toHaveBeenCalledWith(expect.objectContaining({ monthlyEmi: 10_000, totalInterest: 0 }));
    fireEvent.change(screen.getAllByLabelText('Annual interest rate')[1], { target: { value: '12' } });
    await waitFor(() => expect(onCalculate).toHaveBeenLastCalledWith(expect.objectContaining({ annualRatePercent: 12 })));
  });
});

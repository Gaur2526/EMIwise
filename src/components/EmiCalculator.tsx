import { useEffect, useId, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { calculateEmi, MAX_PRINCIPAL, MAX_TENURE_MONTHS } from '../lib/emi';
import type { EmiResult } from '../lib/emi';
import styles from './EmiCalculator.module.css';

export type EmiCalculatorProps = {
  defaultAmount?: number;
  defaultRate?: number;
  defaultTenureMonths?: number;
  currency?: string;
  onCalculate?: (result: EmiResult) => void;
};

type TenureUnit = 'months' | 'years';

export default function EmiCalculator({
  defaultAmount = 2_500_000,
  defaultRate = 8.5,
  defaultTenureMonths = 240,
  currency = 'INR',
  onCalculate,
}: EmiCalculatorProps) {
  const id = useId();
  const [amount, setAmount] = useState(String(defaultAmount));
  const [rate, setRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenureMonths));
  const [unit, setUnit] = useState<TenureUnit>('months');
  const [result, setResult] = useState<EmiResult | null>(null);
  const [pending, setPending] = useState(true);

  const amountNumber = amount.trim() === '' ? Number.NaN : Number(amount);
  const rateNumber = rate.trim() === '' ? Number.NaN : Number(rate);
  const tenureNumber = tenure.trim() === '' ? Number.NaN : Number(tenure);
  const tenureMonths = unit === 'years' ? tenureNumber * 12 : tenureNumber;
  const errors = useMemo(() => ({
    amount: !Number.isFinite(amountNumber) || amountNumber <= 0
      ? 'Enter a loan amount greater than 0.'
      : amountNumber > MAX_PRINCIPAL ? `Maximum loan amount is ${MAX_PRINCIPAL.toLocaleString('en-IN')}.` : '',
    rate: !Number.isFinite(rateNumber) || rateNumber < 0 || rateNumber > 100
      ? 'Enter an interest rate from 0 to 100%.' : '',
    tenure: !Number.isInteger(tenureNumber) || tenureNumber <= 0
      ? `Enter a positive whole number of ${unit}.`
      : !Number.isInteger(tenureMonths) || tenureMonths > MAX_TENURE_MONTHS
        ? `Maximum tenure is ${MAX_TENURE_MONTHS} months (30 years).` : '',
  }), [amountNumber, rateNumber, tenureNumber, tenureMonths, unit]);

  useEffect(() => {
    setPending(true);
    const timer = window.setTimeout(() => {
      if (errors.amount || errors.rate || errors.tenure) {
        setResult(null);
      } else {
        const next = calculateEmi(amountNumber, rateNumber, tenureMonths);
        setResult(next);
        onCalculate?.(next);
      }
      setPending(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [amountNumber, rateNumber, tenureMonths, errors, onCalculate]);

  const formatter = useMemo(() => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  }), [currency]);
  const change = (setter: (value: string) => void) => (event: ChangeEvent<HTMLInputElement>) => setter(event.target.value);
  const field = (name: string, error: string) => ({
    id: `${id}-${name}`, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-${name}-error` : undefined,
  });

  return (
    <section className={styles.card} aria-label="Loan EMI calculator">
      <div className={styles.form}>
        <div className={styles.sectionTitle}><span className={styles.step}>01</span><div><h2>Loan details</h2><p>Adjust the values to explore your estimate.</p></div></div>

        <div className={styles.field}>
          <label htmlFor={`${id}-amount`}>Loan amount</label>
          <div className={styles.inputWrap}><span aria-hidden="true" className={styles.prefix}>₹</span><input {...field('amount', errors.amount)} id={`${id}-amount`} type="number" min="0.01" max={MAX_PRINCIPAL} step="any" inputMode="decimal" value={amount} onChange={change(setAmount)} placeholder="e.g. 2,500,000" /></div>
          {errors.amount && <span className={styles.error} id={`${id}-amount-error`}>{errors.amount}</span>}
          <span className={styles.hint}>Up to {MAX_PRINCIPAL.toLocaleString('en-IN')}</span>
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-rate`}>Annual interest rate</label>
          <div className={styles.inputWrap}><input {...field('rate', errors.rate)} id={`${id}-rate`} type="number" min="0" max="100" step="any" inputMode="decimal" value={rate} onChange={change(setRate)} placeholder="e.g. 8.5" /><span className={styles.suffix}>% p.a.</span></div>
          {errors.rate && <span className={styles.error} id={`${id}-rate-error`}>{errors.rate}</span>}
          <span className={styles.hint}>Enter a rate from 0 to 100%</span>
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}><label htmlFor={`${id}-tenure`}>Loan tenure</label><div className={styles.toggle} role="group" aria-label="Tenure unit"><button type="button" aria-pressed={unit === 'months'} onClick={() => { setUnit('months'); setTenure(String(Math.round(tenureMonths))); }}>Months</button><button type="button" aria-pressed={unit === 'years'} onClick={() => { setUnit('years'); setTenure(String(tenureMonths / 12)); }}>Years</button></div></div>
          <div className={styles.inputWrap}><input {...field('tenure', errors.tenure)} id={`${id}-tenure`} type="number" min="1" max={unit === 'years' ? 30 : MAX_TENURE_MONTHS} step="1" inputMode="numeric" value={tenure} onChange={change(setTenure)} placeholder={unit === 'years' ? 'e.g. 20' : 'e.g. 240'} /><span className={styles.suffix}>{unit}</span></div>
          {errors.tenure && <span className={styles.error} id={`${id}-tenure-error`}>{errors.tenure}</span>}
          <span className={styles.hint}>Maximum 30 years (360 months)</span>
        </div>
        <div className={styles.assurance}><span aria-hidden="true">↗</span> Your estimate updates as you type</div>
      </div>

      <div className={styles.resultPanel} aria-live="polite" aria-busy={pending}>
        <div className={styles.resultHeader}><span className={styles.resultEyebrow}>YOUR ESTIMATED EMI</span><span className={styles.sparkle} aria-hidden="true">✳</span></div>
        {result && !pending ? <>
          <div className={styles.emi}>{formatter.format(result.monthlyEmi)}<span>/ month</span></div>
          <div className={styles.rule} />
          <div className={styles.breakdownTitle}>Payment breakdown</div>
          <div className={styles.bar} role="img" aria-label={`Principal ${formatter.format(result.principal)}, interest ${formatter.format(result.totalInterest)}`}><span style={{ width: `${Math.max(0, result.principal / result.totalPayment * 100)}%` }} /></div>
          <div className={styles.legend}><span><i className={styles.dotPrincipal} />Principal</span><strong>{formatter.format(result.principal)}</strong></div>
          <div className={styles.legend}><span><i className={styles.dotInterest} />Total interest</span><strong>{formatter.format(result.totalInterest)}</strong></div>
          <div className={styles.total}><span>Total amount payable</span><strong>{formatter.format(result.totalPayment)}</strong></div>
          <p className={styles.resultNote}>Calculated at {rateNumber}% annual interest over {tenureMonths} months.</p>
        </> : <div className={styles.placeholder}>{pending ? 'Updating estimate…' : 'Enter valid loan details to see your estimate.'}</div>}
      </div>
    </section>
  );
}

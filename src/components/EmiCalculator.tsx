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

const presets = [
  { label: 'Home', amount: 5_000_000, rate: 8.5, months: 240, icon: '⌂' },
  { label: 'Car', amount: 1_000_000, rate: 9, months: 60, icon: '↗' },
  { label: 'Personal', amount: 300_000, rate: 12, months: 36, icon: '✳' },
];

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
  const [animatedEmi, setAnimatedEmi] = useState(0);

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

  useEffect(() => {
    if (!result) return;
    const target = result.monthlyEmi;
    const start = animatedEmi;
    const startedAt = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const progress = Math.min((time - startedAt) / 400, 1);
      const eased = 1 - (1 - progress) ** 3;
      setAnimatedEmi(start + (target - start) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [result]);

  const formatter = useMemo(() => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  }), [currency]);
  const change = (setter: (value: string) => void) => (event: ChangeEvent<HTMLInputElement>) => setter(event.target.value);
  const field = (name: string, error: string) => ({
    id: `${id}-${name}`, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-${name}-error` : undefined,
  });
  const amountPercent = Math.min(100, Math.max(0, amountNumber / MAX_PRINCIPAL * 100));
  const ratePercent = Math.min(100, Math.max(0, rateNumber));
  const tenureMax = unit === 'years' ? 30 : MAX_TENURE_MONTHS;
  const tenurePercent = Math.min(100, Math.max(0, tenureNumber / tenureMax * 100));
  const principalShare = result ? result.principal / result.totalPayment : 0;
  const interestShare = 1 - principalShare;
  const circumference = 2 * Math.PI * 48;

  const applyPreset = (preset: typeof presets[number]) => {
    setAmount(String(preset.amount));
    setRate(String(preset.rate));
    setUnit('years');
    setTenure(String(preset.months / 12));
  };

  return (
    <section className={styles.card} aria-label="Loan EMI calculator">
      <div className={styles.form}>
        <div className={styles.sectionTitle}>
          <span className={styles.step}>01</span>
          <div><h2>Shape your loan</h2><p>A few details make your estimate personal.</p></div>
        </div>

        <div className={styles.presets} aria-label="Quick presets">
          <span className={styles.presetLabel}>QUICK START</span>
          <div className={styles.presetList}>{presets.map((preset) => (
            <button className={styles.preset} key={preset.label} type="button" onClick={() => applyPreset(preset)}>
              <span aria-hidden="true">{preset.icon}</span>{preset.label}
            </button>
          ))}</div>
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-amount`}>Loan amount</label>
          <div className={`${styles.inputWrap} ${errors.amount ? styles.invalid : ''}`}>
            <span aria-hidden="true" className={styles.prefix}>₹</span>
            <input {...field('amount', errors.amount)} id={`${id}-amount`} type="number" min="0.01" max={MAX_PRINCIPAL} step="any" inputMode="decimal" value={amount} onChange={change(setAmount)} placeholder="e.g. 2,500,000" />
            {errors.amount && <span className={styles.errorIcon} aria-hidden="true">!</span>}
          </div>
          {errors.amount && <span className={styles.error} id={`${id}-amount-error`}>{errors.amount}</span>}
          <input className={styles.range} aria-label="Adjust loan amount" type="range" min="0" max={MAX_PRINCIPAL} step="10000" value={Number.isFinite(amountNumber) ? Math.min(MAX_PRINCIPAL, Math.max(0, amountNumber)) : 0} style={{ '--range-progress': `${amountPercent}%` } as React.CSSProperties} onChange={change(setAmount)} />
          <span className={styles.hint}>Up to {MAX_PRINCIPAL.toLocaleString('en-IN')}</span>
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-rate`}>Annual interest rate</label>
          <div className={`${styles.inputWrap} ${errors.rate ? styles.invalid : ''}`}>
            <input {...field('rate', errors.rate)} id={`${id}-rate`} type="number" min="0" max="100" step="any" inputMode="decimal" value={rate} onChange={change(setRate)} placeholder="e.g. 8.5" />
            <span className={styles.suffix}>% p.a.</span>
            {errors.rate && <span className={`${styles.errorIcon} ${styles.suffixError}`} aria-hidden="true">!</span>}
          </div>
          {errors.rate && <span className={styles.error} id={`${id}-rate-error`}>{errors.rate}</span>}
          <input className={styles.range} aria-label="Adjust annual interest rate" type="range" min="0" max="100" step="0.1" value={Number.isFinite(rateNumber) ? Math.min(100, Math.max(0, rateNumber)) : 0} style={{ '--range-progress': `${ratePercent}%` } as React.CSSProperties} onChange={change(setRate)} />
          <span className={styles.hint}>Enter a rate from 0 to 100%</span>
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor={`${id}-tenure`}>Loan tenure</label>
            <div className={styles.toggle} role="group" aria-label="Tenure unit">
              <span className={`${styles.toggleHighlight} ${unit === 'years' ? styles.yearsActive : ''}`} />
              <button type="button" aria-pressed={unit === 'months'} onClick={() => { setUnit('months'); setTenure(String(Math.round(tenureMonths))); }}>Months</button>
              <button type="button" aria-pressed={unit === 'years'} onClick={() => { setUnit('years'); setTenure(String(tenureMonths / 12)); }}>Years</button>
            </div>
          </div>
          <div className={`${styles.inputWrap} ${errors.tenure ? styles.invalid : ''}`}>
            <input {...field('tenure', errors.tenure)} id={`${id}-tenure`} type="number" min="1" max={tenureMax} step="1" inputMode="numeric" value={tenure} onChange={change(setTenure)} placeholder={unit === 'years' ? 'e.g. 20' : 'e.g. 240'} />
            <span className={styles.suffix}>{unit}</span>
            {errors.tenure && <span className={`${styles.errorIcon} ${styles.suffixError}`} aria-hidden="true">!</span>}
          </div>
          {errors.tenure && <span className={styles.error} id={`${id}-tenure-error`}>{errors.tenure}</span>}
          <input className={styles.range} aria-label="Adjust loan tenure" type="range" min="1" max={tenureMax} step="1" value={Number.isFinite(tenureNumber) ? Math.min(tenureMax, Math.max(1, tenureNumber)) : 1} style={{ '--range-progress': `${tenurePercent}%` } as React.CSSProperties} onChange={change(setTenure)} />
          <span className={styles.hint}>Maximum 30 years (360 months)</span>
        </div>
        <div className={styles.assurance}><span aria-hidden="true">✓</span> Your estimate updates as you type</div>
      </div>

      <div className={styles.resultPanel} aria-live="polite" aria-busy={pending}>
        <div className={styles.resultHeader}><span className={styles.resultEyebrow}>YOUR ESTIMATED EMI</span><span className={styles.sparkle} aria-hidden="true">✳</span></div>
        {result && !pending ? <>
          <div className={styles.emi}>{formatter.format(animatedEmi)}<span>/ month</span></div>
          <p className={styles.resultNote}>You’ll pay {formatter.format(result.totalInterest)} in interest over {result.tenureMonths} months.</p>
          <div className={styles.visualBreakdown}>
            <svg className={styles.donut} viewBox="0 0 120 120" role="img" aria-label={`Principal ${formatter.format(result.principal)}, interest ${formatter.format(result.totalInterest)}`}>
              <circle className={styles.donutTrack} cx="60" cy="60" r="48" />
              <circle className={styles.donutPrincipal} cx="60" cy="60" r="48" strokeDasharray={`${principalShare * circumference} ${circumference}`} />
              <circle className={styles.donutInterest} cx="60" cy="60" r="48" strokeDasharray={`${interestShare * circumference} ${circumference}`} strokeDashoffset={`${-principalShare * circumference}`} />
              <text className={styles.donutTitle} x="60" y="55" textAnchor="middle">TOTAL</text>
              <text className={styles.donutValue} x="60" y="70" textAnchor="middle">PAYABLE</text>
            </svg>
            <div className={styles.stats}>
              <div className={styles.statTile}><span className={styles.statLabel}><i className={styles.dotPrincipal} />Principal</span><strong>{formatter.format(result.principal)}</strong></div>
              <div className={styles.statTile}><span className={styles.statLabel}><i className={styles.dotInterest} />Total interest</span><strong>{formatter.format(result.totalInterest)}</strong></div>
              <div className={`${styles.statTile} ${styles.totalTile}`}><span className={styles.statLabel}><i className={styles.dotTotal} />Total payable</span><strong>{formatter.format(result.totalPayment)}</strong></div>
            </div>
          </div>
          <p className={styles.calculationNote}>Calculated at {rateNumber}% annual interest over {tenureMonths} months.</p>
        </> : <div className={styles.placeholder}><span className={styles.placeholderIcon} aria-hidden="true">✦</span><strong>{pending ? 'Tuning your estimate…' : 'Ready when you are'}</strong><span>{pending ? 'Your numbers are coming together.' : 'Enter valid loan details to see your estimate.'}</span></div>}
      </div>
    </section>
  );
}

# EMI Calculator

A small, reusable React and TypeScript loan EMI calculator with a Vite demo. It updates its estimate as you type and gives a clear principal and interest breakdown.

## Features

- Principal, annual interest rate, and tenure inputs with inline validation
- Tenure toggle between months and years, up to 360 months
- Monthly EMI, total interest, total payable, and a lightweight SVG-free breakdown bar
- Currency formatting with `Intl.NumberFormat` (INR and `en-IN` by default)
- Accessible labels, error descriptions, focus styles, and responsive layout
- Live calculation debounced by 200 ms

## Design

The EMIwise interface uses a soft indigo and sky gradient, translucent glass panels, touch-friendly synced sliders, animated tenure pills, and a stroked SVG donut to make the principal and interest split easier to scan. The EMI count-up respects reduced-motion preferences, and the page follows the system color scheme. The header logo pairs an indigo-to-sky badge and white donut mark with the EMIwise wordmark; a matching SVG favicon is included. Typography uses SF Pro on Apple devices, with Inter as the fallback elsewhere.

## Theme

Choose Light, Dark, or System from the header control. The preference is saved as `emiwise-theme`; System follows OS appearance changes live. Theme colors are defined as CSS custom properties in `src/styles.css` under `:root` and `:root[data-theme="dark"]`. To add another theme, add its variable values under a matching `:root[data-theme="…"]` selector and resolve that choice in `src/hooks/useTheme.ts`.

## Formula

For principal `P`, monthly rate `r = annual rate / 12 / 100`, and `n` months, EMI is `P × r × (1 + r)^n / ((1 + r)^n − 1)`. At 0% interest, EMI is `P / n`. Total payable is the unrounded EMI multiplied by `n`, and total interest is total payable minus principal; values are rounded only for display.

## Setup

```sh
npm install
npm run dev
npm test
```

## Use as a component

```tsx
import EmiCalculator from './components/EmiCalculator';
import type { EmiResult } from './lib/emi';

function LoanPlanner() {
  const handleCalculate = (result: EmiResult) => console.log(result);
  return (
    <EmiCalculator
      defaultAmount={2_500_000}
      defaultRate={8.5}
      defaultTenureMonths={240}
      currency="INR"
      onCalculate={handleCalculate}
    />
  );
}
```

The component also exports `EmiCalculatorProps`; the pure `calculateEmi` function and `EmiResult` type are exported from `src/lib/emi`.

## Calculation and validation

`calculateEmi` has no React dependency and computes in O(1) time and space. It throws `RangeError` for invalid values. The UI requires a positive finite principal up to 1,000,000,000, a finite annual rate from 0 through 100%, and a positive whole-number tenure that converts to 1–360 months. Empty, nonnumeric, and non-finite values are rejected.

## Screenshot

_Screenshot placeholder: add a screenshot of the demo here._

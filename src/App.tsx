import EmiCalculator from './components/EmiCalculator';

export default function App() {
  return (
    <main className="demo-shell">
      <div className="demo-heading">
        <span className="eyebrow">PLAN WITH CONFIDENCE</span>
        <h1>Know your monthly commitment.</h1>
        <p>Explore your loan options with a clear, simple estimate.</p>
      </div>
      <EmiCalculator />
      <p className="demo-footnote">Estimates are for planning purposes and may differ from lender terms.</p>
    </main>
  );
}

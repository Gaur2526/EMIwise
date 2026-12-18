import EmiCalculator from './components/EmiCalculator';
import Logo from './components/Logo';

export default function App() {
  return (
    <main className="page-shell" id="top">
      <header className="site-header"><Logo /><span className="header-note">A clearer way to plan</span></header>
      <section className="hero-copy">
        <span className="eyebrow"><i /> SMARTER LOAN PLANNING</span>
        <h1>Make room for<br /><span>what matters.</span></h1>
        <p>Your monthly picture, made beautifully clear.</p>
      </section>
      <EmiCalculator />
      <footer className="page-footer"><span>Made for confident decisions.</span><span>Estimates are for planning and may differ from lender terms.</span></footer>
    </main>
  );
}

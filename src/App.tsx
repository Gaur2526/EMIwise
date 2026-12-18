import EmiCalculator from './components/EmiCalculator';
import Logo from './components/Logo';
import ThemeToggle from './components/ThemeToggle';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, setTheme } = useTheme();

  return (
    <main className="page-shell" id="top">
      <header className="site-header">
        <Logo />
        <div className="header-actions"><span className="header-note">A clearer way to plan</span><ThemeToggle theme={theme} onChange={setTheme} /></div>
      </header>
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

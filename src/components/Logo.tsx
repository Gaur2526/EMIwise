export default function Logo() {
  return (
    <a className="brand" href="#top" aria-label="EMIwise home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="12" stroke="currentColor" strokeOpacity=".32" strokeWidth="4" />
          <path d="M20 8a12 12 0 1 1-7.05 21.7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="brand-name">EMI<span>wise</span></span>
    </a>
  );
}

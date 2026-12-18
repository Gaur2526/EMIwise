import type { ThemeChoice } from '../hooks/useTheme';
import type { ReactNode } from 'react';
import styles from './ThemeToggle.module.css';

type ThemeToggleProps = {
  theme: ThemeChoice;
  onChange: (theme: ThemeChoice) => void;
};

const options: { value: ThemeChoice; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Light theme', icon: <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.2" /><path d="M10 1.8v2M10 16.2v2M18.2 10h-2M3.8 10h-2m14-5.8-1.4 1.4m-8.8 8.8-1.4 1.4m11.6 0-1.4-1.4M5.6 5.6 4.2 4.2" /></svg> },
  { value: 'dark', label: 'Dark theme', icon: <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.8 12.3A7.2 7.2 0 0 1 7.7 3.2a7.4 7.4 0 1 0 9.1 9.1Z" /></svg> },
  { value: 'system', label: 'System theme', icon: <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="15" height="11" rx="2" /><path d="M7.5 17h5m-2.5-3v3" /></svg> },
];

export default function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className={styles.toggle} role="group" aria-label="Color theme">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-label={option.label}
          aria-pressed={theme === option.value}
          title={option.label}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}

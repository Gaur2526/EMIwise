import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from './useTheme';

function ThemeHarness() {
  const { theme, setTheme } = useTheme();
  return <ThemeToggle theme={theme} onChange={setTheme} />;
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.head.innerHTML = '<meta name="theme-color" content="#4F46E5" />';
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
});

describe('theme preference', () => {
  it('defaults to System when there is no saved value', async () => {
    render(<ThemeHarness />);
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'light'));
  });

  it('sets the dark theme and persists the choice', async () => {
    render(<ThemeHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Dark theme' }));
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'));
    expect(window.localStorage.getItem('emiwise-theme')).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#0B1020');
    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('restores a saved value and falls back to System for invalid storage', async () => {
    window.localStorage.setItem('emiwise-theme', 'light');
    const { unmount } = render(<ThemeHarness />);
    expect(screen.getByRole('button', { name: 'Light theme' })).toHaveAttribute('aria-pressed', 'true');
    unmount();

    window.localStorage.setItem('emiwise-theme', 'sepia');
    render(<ThemeHarness />);
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'light'));
  });

  it('tracks live system preference changes while System is selected', async () => {
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: false,
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.push(listener),
      removeEventListener: vi.fn(),
    }));
    render(<ThemeHarness />);
    listeners[0]({ matches: true } as MediaQueryListEvent);
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'));
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute('aria-pressed', 'true');
  });
});

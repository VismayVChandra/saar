import { MonitorSmartphone, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cx } from '../services/text';

/** Cycles Light → Dark → System. Icon reflects the current preference. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : MonitorSmartphone;
  const label = `Colour theme: ${theme === 'system' ? 'follow system' : theme}. Switch to ${next}.`;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cx(
        'inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/70 text-ink-soft transition duration-200 hover:border-accent/40 hover:text-accent',
        className,
      )}
      aria-label={label}
      title={label}
    >
      <Icon className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.7} aria-hidden="true" />
    </button>
  );
}


/**
 * Accessible quantity control with explicit bounds (min 1, max = stock / cap).
 */
export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  size = 'md',
  label = 'Quantity',
  className = '',
}) {
  const safeMax = Math.max(min, Number(max) || min);
  const canDecrease = value > min;
  const canIncrease = value < safeMax;
  const buttonSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const valueWidth = size === 'sm' ? 'min-w-8 text-[11px]' : 'min-w-10 text-xs';

  return (
    <div
      className={`inline-flex items-stretch border border-outline/30 bg-obsidian-deep/40 ${className}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={!canDecrease}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={`${buttonSize} inline-flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-on-surface-variant transition-colors`}
      >
        <span className="material-symbols-outlined text-base">remove</span>
      </button>
      <span
        aria-live="polite"
        className={`${valueWidth} inline-flex items-center justify-center font-label-technical tracking-widest text-on-surface select-none`}
      >
        {String(value).padStart(2, '0')}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        disabled={!canIncrease}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={`${buttonSize} inline-flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-on-surface-variant transition-colors`}
      >
        <span className="material-symbols-outlined text-base">add</span>
      </button>
    </div>
  );
}

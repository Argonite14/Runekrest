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
  const buttonSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const valueWidth = size === 'sm' ? 'min-w-8 text-xs' : 'min-w-10 text-sm';

  return (
    <div
      className={`inline-flex items-stretch overflow-hidden rounded-lg border border-glass-stroke bg-surface-container ${className}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={!canDecrease}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={`${buttonSize} inline-flex items-center justify-center text-on-surface-variant transition-colors duration-150 hover:bg-surface-container-high hover:text-on-surface disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <span className="material-symbols-outlined text-base">remove</span>
      </button>
      <span
        aria-live="polite"
        className={`${valueWidth} meta inline-flex items-center justify-center text-on-surface`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        disabled={!canIncrease}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={`${buttonSize} inline-flex items-center justify-center text-on-surface-variant transition-colors duration-150 hover:bg-surface-container-high hover:text-on-surface disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <span className="material-symbols-outlined text-base">add</span>
      </button>
    </div>
  );
}

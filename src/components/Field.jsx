import { useId } from 'react';

const CONTROL_BASE =
  'w-full bg-transparent border-0 border-b px-0 py-2.5 font-body-md text-sm text-on-surface placeholder:text-outline/40 focus:outline-none focus:ring-0 transition-colors duration-300';

/**
 * Line-style form field matching the Runekrest technical aesthetic.
 * Supports as="input" | "textarea" | "select".
 */
export default function Field({
  label,
  name,
  id,
  as = 'input',
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  hint,
  options,
  rows = 4,
  autoComplete,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || `field-${name}-${generatedId}`;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  const stateClasses = error
    ? 'border-danger/70 focus:border-danger'
    : 'border-outline/30 focus:border-primary';
  const controlClasses = `${CONTROL_BASE} ${stateClasses} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`;

  const sharedProps = {
    id: fieldId,
    name,
    value,
    onChange,
    placeholder,
    required,
    disabled,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    className: controlClasses,
  };

  return (
    <div className={className}>
      <label
        htmlFor={fieldId}
        className="font-label-technical text-[10px] text-primary block mb-1.5 select-none uppercase tracking-[0.15em]"
      >
        {label}
        {required ? <span className="text-primary/60"> *</span> : null}
      </label>

      {as === 'textarea' ? (
        <textarea {...sharedProps} rows={rows} {...rest} />
      ) : as === 'select' ? (
        <div className="relative">
          <select {...sharedProps} {...rest} className={`${controlClasses} appearance-none pr-7 cursor-pointer`}>
            {children ||
              (options || []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
          <span className="material-symbols-outlined pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-lg text-primary/80">
            expand_more
          </span>
        </div>
      ) : (
        <input {...sharedProps} type={type} autoComplete={autoComplete} {...rest} />
      )}

      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="mt-2 font-label-technical text-[10px] text-danger tracking-wide">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="mt-2 font-label-technical text-[10px] text-outline/70 tracking-wide">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

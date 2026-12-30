import { useId } from 'react';

/**
 * Form field matching the Runekrest studio aesthetic.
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
  const controlClasses = `input ${disabled ? 'cursor-not-allowed opacity-50' : ''}`;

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
      <label htmlFor={fieldId} className="field-label">
        {label}
        {required ? <span className="text-primary"> *</span> : null}
      </label>

      {as === 'textarea' ? (
        <textarea {...sharedProps} rows={rows} {...rest} />
      ) : as === 'select' ? (
        <div className="relative">
          <select {...sharedProps} {...rest} className={`${controlClasses} cursor-pointer appearance-none pr-9`}>
            {children ||
              (options || []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
          <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-base text-outline">
            expand_more
          </span>
        </div>
      ) : (
        <input {...sharedProps} type={type} autoComplete={autoComplete} {...rest} />
      )}

      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-outline">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

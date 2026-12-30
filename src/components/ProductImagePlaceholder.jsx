/**
 * Honest placeholder for product imagery that has not been photographed yet.
 * Sized by its parent so it fits cards, galleries and order thumbnails.
 */
export default function ProductImagePlaceholder({ className = '', compact = false }) {
  return (
    <div
      className={`plate plate__ticks ${className}`}
      role="img"
      aria-label="Product photograph to be announced"
    >
      <span className={compact ? 'plate__label' : 'plate__label text-sm'}>To Be Announced</span>
      {compact ? null : <span className="plate__label">Product photograph</span>}
    </div>
  );
}

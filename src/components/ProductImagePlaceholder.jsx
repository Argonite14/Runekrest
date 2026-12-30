/**
 * Neutral placeholder for product imagery that has not been produced yet.
 * Sized by its parent so it fits cards, galleries and order thumbnails.
 */
export default function ProductImagePlaceholder({ className = '', compact = false }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-surface-container ${className}`}
      role="img"
      aria-label="Product image to be announced"
    >
      <span
        className={`relative px-2 text-center font-mono text-outline ${
          compact ? 'text-[11px] leading-tight' : 'text-xs md:text-sm'
        }`}
      >
        To Be Announced
      </span>
    </div>
  );
}

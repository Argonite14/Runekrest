/**
 * Neutral placeholder for product imagery that has not been produced yet.
 * Sized by its parent so it fits cards, galleries and order thumbnails.
 */
export default function ProductImagePlaceholder({ className = '', compact = false }) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-surface-container flex items-center justify-center ${className}`}
      role="img"
      aria-label="Product image to be announced"
    >
      <div className="absolute inset-0 technical-grid opacity-30 pointer-events-none" aria-hidden="true"></div>
      <span
        className={`relative px-2 text-center font-label-technical uppercase text-outline/70 ${
          compact
            ? 'text-[7px] leading-tight tracking-[0.16em]'
            : 'text-[10px] md:text-xs tracking-[0.28em]'
        }`}
      >
        To Be Announced
      </span>
    </div>
  );
}

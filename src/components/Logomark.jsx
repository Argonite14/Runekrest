/**
 * Studio mark: a geometric R drawn like a drafting square, with a single
 * enamel-coloured registration dot.
 */
export default function Logomark({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 21V3h7.5a5 5 0 0 1 0 10H5M12.5 13L19 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="5" cy="3" r="1.6" fill="currentColor" />
    </svg>
  );
}

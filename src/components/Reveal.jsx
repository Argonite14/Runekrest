import { useEffect, useRef, useState } from 'react';

/**
 * Fades content up the first time it enters the viewport (uses .scroll-reveal).
 * Wrap cards instead of applying directly to elements with their own transitions.
 * Extra props (id, aria-*, etc.) are forwarded to the rendered element.
 */
export default function Reveal({ children, className = '', delay = 0, as: Tag = 'div', style, ...rest }) {
  const ref = useRef(null);
  const [canObserve] = useState(() => typeof IntersectionObserver !== 'undefined');
  const [visible, setVisible] = useState(!canObserve);

  useEffect(() => {
    const node = ref.current;
    if (!node || !canObserve || visible) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canObserve, visible]);

  return (
    <Tag
      ref={ref}
      className={`scroll-reveal ${visible ? 'active' : ''} ${className}`}
      style={{ ...(style || {}), ...(delay ? { transitionDelay: `${delay}ms` } : {}) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

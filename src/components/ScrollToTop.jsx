import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SNAP_ROUTES = new Set(['/', '/about']);

/**
 * Scrolls to the top on navigation, or to the referenced section when a hash
 * is present. Section snapping (the original home page behaviour) is enabled
 * only on the editorial pages so long catalog / checkout pages scroll freely.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('no-snap', !SNAP_ROUTES.has(pathname));

    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const frame = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return null;
}

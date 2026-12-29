import { useEffect } from 'react';

/**
 * Locks page scrolling while a drawer / modal is open and restores the
 * previous overflow value on close or unmount.
 */
export default function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return undefined;
    const { body } = document;
    const previous = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = previous;
    };
  }, [locked]);
}

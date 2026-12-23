import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

function SmoothScroll({ children }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    if (reducedMotion.matches) return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      anchors: true,
      syncTouch: false,
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return children;
}

export default SmoothScroll;
import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * SmoothScroll — integrates Lenis for buttery smooth scrolling with momentum.
 *
 * Lenis provides:
 * - Physics-based smooth scrolling with momentum
 * - 60FPS smooth animations
 * - Native scroll events and IntersectionObserver support
 * - Accessibility respect (prefers-reduced-motion)
 * - Optimized for performance across all devices
 */
export default function SmoothScroll() {
  useEffect(() => {
    // Respect prefers-reduced-motion
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (noMotion) return;

    // Initialize Lenis with buttery smooth scrolling
    const lenis = new Lenis({
      duration: 1.0,           // Shorter duration so each wheel notch covers distance at a normal pace
      easing: (t) => {
        // Ease-out cubic: quick start, gentle settle (the old expo in-out curve crawled at both ends)
        return 1 - Math.pow(1 - t, 3);
      },
      direction: 'vertical',
      gestureDirection: 'vertical',
      smoothWheel: true,       // Smooth wheel scrolling
      smoothTouch: false,      // Native touch momentum (best for mobile)
      wheelMultiplier: 1,      // Fine-tune wheel sensitivity for smooth feel
      touchMultiplier: 1.2,    // Touch momentum
    });
    window.portfolioLenis = lenis;

    // High-performance RAF loop
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };

    const animationFrameId = requestAnimationFrame(raf);

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      if (window.portfolioLenis === lenis) delete window.portfolioLenis;
      lenis.destroy();
    };
  }, []);

  return null;
}

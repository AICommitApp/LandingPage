import { useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { IDES } from './data';
import styles from './home.module.css';

/**
 * The supported IDEs in one big line that moves with the page. It never moves
 * by itself, so it needs no pause control. With reduced motion it wraps.
 */
export const IdeMarquee = () => {
  const band = useRef<HTMLElement>(null);
  const line = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: band, offset: ['start end', 'end start'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const el = line.current;
    if (!el) return;
    if (reduceMotion) {
      el.style.removeProperty('transform');
      return;
    }
    const travel = Math.max(0, el.scrollWidth - window.innerWidth);
    el.style.transform = `translate3d(${-travel * p}px, 0, 0)`;
  });

  return (
    <section ref={band} className={styles.marquee} aria-labelledby="ides-heading">
      <h2 id="ides-heading" className={styles.marqueeLabel}>
        Works in the Commit tool window of
      </h2>
      <ul ref={line} className={styles.marqueeLine}>
        {IDES.map((ide) => (
          <li key={ide}>{ide}</li>
        ))}
      </ul>
    </section>
  );
};

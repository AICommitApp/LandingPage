import type { ReactNode } from 'react';
import { useReveal } from './useReveal';
import styles from './home.module.css';

/** Section heading. It stretches to full width as it scrolls into view. */
export const Heading = ({ children, large = false }: { children: ReactNode; large?: boolean }) => {
  const ref = useReveal<HTMLHeadingElement>();
  return (
    <h2 ref={ref} className={styles.h2} data-large={large || undefined}>
      {children}
    </h2>
  );
};

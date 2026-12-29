import { MEASUREMENTS, SHOW_PERFORMANCE } from '@/lib/performance';
import { formatValue } from '@/lib/performance-format';
import styles from './performance.module.css';

/** The first measurement in one line, for the top of the home page. */
export const PerfHeadline = () => {
  if (!SHOW_PERFORMANCE) return null;
  const { label, unit, before, after, release } = MEASUREMENTS[0];
  const text = (value: number | null) => (value === null ? '…' : formatValue(value, unit));
  return (
    <a href="#performance" className={styles.headline}>
      <span className={styles.headlineLabel}>{label}</span>
      <span className={styles.chips}>
        <span className={styles.chip} data-kind="remove">
          <span className="sr-only">Before: </span>
          <span aria-hidden="true">−</span> {text(before)}
        </span>
        <span className={styles.chip} data-kind="add">
          <span className="sr-only">After: </span>
          <span aria-hidden="true">+</span> {text(after)}
        </span>
      </span>
      {/* Someone who installs the plugin today doesn't get this yet. */}
      {release === 'unreleased' ? <span className={styles.headlineNote}>in the next release</span> : null}
    </a>
  );
};

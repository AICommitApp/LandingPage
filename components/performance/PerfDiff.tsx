import type { CSSProperties } from 'react';
import { useReveal } from '@/components/home/useReveal';
import type { Measurement } from '@/lib/performance';
import { describeChange, formatValue, type Unit } from '@/lib/performance-format';
import styles from './performance.module.css';

const releaseLabel = (baseline: string, release: string) =>
  `${baseline} to ${release === 'unreleased' ? 'the next release' : release}`;

type LineProps = { kind: 'remove' | 'add'; value: number | null; max: number; unit: Unit };

const Line = ({ kind, value, max, unit }: LineProps) => (
  <div className={styles.line} data-kind={kind}>
    <dt>
      <span aria-hidden="true">{kind === 'add' ? '+' : '−'}</span>
      <span className="sr-only">{kind === 'add' ? 'After' : 'Before'}</span>
    </dt>
    <dd>
      {value === null ? (
        <span className={styles.empty}>Not measured yet</span>
      ) : (
        <>
          {value > 0 ? (
            <span
              className={styles.bar}
              style={{ '--size': value / max } as CSSProperties}
              aria-hidden="true"
            />
          ) : null}
          <span className={styles.value}>{formatValue(value, unit)}</span>
        </>
      )}
    </dd>
  </div>
);

type PerfDiffProps = {
  items: readonly Measurement[];
  /**
   * `row` draws each pair to its own scale, for results that have nothing to do
   * with each other. `shared` uses one scale, so rows can be compared too.
   */
  scale?: 'row' | 'shared';
};

/** Before and after as a diff: the old time is the removed line, the new one the added line. */
export const PerfDiff = ({ items, scale = 'row' }: PerfDiffProps) => {
  const list = useReveal<HTMLUListElement>();
  const largest = (rows: readonly Measurement[]) =>
    Math.max(0, ...rows.flatMap((row) => [row.before ?? 0, row.after ?? 0]));
  const sharedMax = largest(items);

  return (
    <div className={styles.diff}>
      <p className={styles.legend}>
        <span data-kind="remove">− Before</span>
        <span data-kind="add">+ After</span>
        {scale === 'row' ? 'Each pair has its own scale.' : 'All bars share one scale.'}
      </p>
      <ul ref={list} className={styles.rows} data-compact={scale === 'shared' || undefined}>
        {items.map((item, index) => {
          const max = scale === 'shared' ? sharedMax : largest([item]);
          return (
            <li key={item.id} style={{ '--i': index } as CSSProperties}>
              <div className={styles.what}>
                <p className={styles.label}>{item.label}</p>
                {item.detail ? <p className={styles.detail}>{item.detail}</p> : null}
              </div>
              <dl className={styles.lines}>
                <Line kind="remove" value={item.before} max={max} unit={item.unit} />
                <Line kind="add" value={item.after} max={max} unit={item.unit} />
              </dl>
              <div className={styles.outcome}>
                {item.before !== null && item.after !== null ? (
                  <p className={styles.change}>{describeChange(item.before, item.after, item.unit)}</p>
                ) : null}
                {item.baseline && item.release ? (
                  <p className={styles.detail}>{releaseLabel(item.baseline, item.release)}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

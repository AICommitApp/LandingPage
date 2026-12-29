import Link from 'next/link';
import { Heading } from '@/components/home/Heading';
import home from '@/components/home/home.module.css';
import { findPost, postPath } from '@/lib/blog';
import { ENVIRONMENT, MEASUREMENTS, SHOW_PERFORMANCE } from '@/lib/performance';
import { PerfDiff } from './PerfDiff';
import styles from './performance.module.css';

const POST = findPost('making-aicommit-faster');

export const PerfSection = () => {
  if (!SHOW_PERFORMANCE) return null;
  const { method, ide, machine } = ENVIRONMENT;
  return (
    <section id="performance" className={`${home.section} ${home.dark}`}>
      <div className={home.container}>
        <div className={home.split}>
          <Heading>The wait, before and after</Heading>
          <p>
            This is the work AICommit does before the model starts writing, in the old version and the new
            one. The time your provider takes is not included.
          </p>
        </div>
        <div className={styles.homeDiff}>
          <PerfDiff items={MEASUREMENTS} />
        </div>
        <div className={styles.source}>
          <p>{method && ide && machine ? `${method}. ${ide}, ${machine}.` : 'Method, IDE and machine to be added.'}</p>
          {POST ? (
            <Link href={postPath(POST.slug)} className={home.textLink}>
              All results and how we measured them
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
};

import { PerfDiff } from '@/components/performance/PerfDiff';
import { ENVIRONMENT, FILE_COUNTS, MEASUREMENTS, REPEAT_RUN, type Environment } from '@/lib/performance';
import { formatValue } from '@/lib/performance-format';
import styles from '../blog.module.css';
import type { PostSection } from './types';

const only = (...ids: string[]) => MEASUREMENTS.filter((item) => ids.includes(item.id));

/** A measured value inside a sentence, so the text can't disagree with the charts. */
const Value = ({ of: id, is }: { of: string; is: 'before' | 'after' }) => {
  const item = [...MEASUREMENTS, ...FILE_COUNTS, REPEAT_RUN].find((candidate) => candidate.id === id);
  const value = item?.[is] ?? null;
  return <>{item && value !== null ? formatValue(value, item.unit) : '…'}</>;
};

const ENVIRONMENT_ROWS: readonly [keyof Environment, string][] = [
  ['machine', 'Machine'],
  ['ide', 'IDE'],
  ['git', 'Git'],
  ['repositories', 'Repository'],
  ['method', 'Method'],
  ['date', 'Measured on'],
];

export const MAKING_AICOMMIT_FASTER: readonly PostSection[] = [
  {
    id: 'results',
    title: 'The results',
    body: (
      <>
        <p>
          Before a model can write your commit message, AICommit has to read the files you changed, work out
          the diff and check that it fits the model. That happens on your machine, and it is the part we can
          make faster.
        </p>
        <p>
          In 3.9.0, doing this for 40 changed files right after the IDE starts takes{' '}
          <Value of="read-files" is="before" />. In 3.10.0 it takes <Value of="read-files" is="after" />.
          Very large files and token counting were already fixed in 3.8.2.
        </p>
        <figure className={styles.figure}>
          <PerfDiff items={MEASUREMENTS} />
          <figcaption>The time your provider takes to answer is not part of any number on this page.</figcaption>
        </figure>
      </>
    ),
  },
  {
    id: 'method',
    title: 'How we measured',
    body: (
      <>
        <p>
          We compiled the same measuring code into each version of AICommit and ran it inside a real IDE.
          Other programs were open on the Mac, so we took turns between the versions.
        </p>
        <ul className={styles.list}>
          <li>
            <strong>Reading files:</strong> 3.9.0 against 3.10.0. We started the IDE
            five times per version and used the median of the first runs. For each number of files we then
            took the median of 35 more runs, and emptied the IDE’s cache of old file versions before each
            one. Both versions produced exactly the same text.
          </li>
          <li>
            <strong>Large files:</strong> 3.8.1 against 3.9.0, which has the same diff code as 3.8.2. Each
            number is the median of ten runs over two IDE starts.
          </li>
          <li>
            <strong>Token counts:</strong> not timed. We counted the requests in the code of 3.8.1 and 3.8.2.
          </li>
        </ul>
        <p>We did not empty the operating system’s own file cache, so the files were already in memory.</p>
        <table className={styles.facts}>
          <tbody>
            {ENVIRONMENT_ROWS.map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td>{ENVIRONMENT[key] ?? 'To be added'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: 'reading-files',
    title: 'Reading the changed files',
    body: (
      <>
        <p>
          To show what changed in a file, AICommit needs the version from your last commit. In 3.9.0 that
          meant one git process per file, one after another. Starting a process costs about the same however
          small the file is, so the wait grows with every file you change.
        </p>
        <p>
          Version 3.10.0 reads up to 40 files with a single <code>git cat-file --batch</code> and works out
          four diffs at a time. Files over 1 MB, symbolic links and paths with spaces are still read one by
          one. If the batch fails for any reason, AICommit goes back to reading every file on its own.
        </p>
        <figure className={styles.figure}>
          <PerfDiff items={FILE_COUNTS} scale="shared" />
          <figcaption>
            Time to read the changed files and work out their diff, once the IDE has warmed up. The first run
            after a start is the number at the top of this page.
          </figcaption>
        </figure>
      </>
    ),
  },
  {
    id: 'large-diffs',
    title: 'Large files',
    body: (
      <>
        <p>
          AICommit finds changed lines with Myers’ algorithm, which is fast when little has changed. Its cost
          grows with the square of the number of changes, though, and in a new file every line is a change.
        </p>
        <p>
          Since 3.8.2 a new file skips the comparison, because there is nothing to compare it with. For a
          heavily rewritten file, AICommit stops Myers after 1,000 added or removed lines and uses the line
          diff built into the IDE. That diff still contains every change, but it can group the lines differently.
        </p>
        <figure className={styles.figure}>
          <PerfDiff items={only('new-file', 'rewrite')} />
        </figure>
      </>
    ),
  },
  {
    id: 'requests',
    title: 'Requests before the first word',
    body: (
      <>
        <p>
          Claude and Gemini can tell you how many tokens a text has, but asking takes a request. Version 3.8.1
          sent at least three to Claude, or one to Gemini, before every generation, to find out whether the
          diff fits.
        </p>
        <p>
          A token is at least one byte long. So if the prompt has fewer bytes than the model allows tokens, it
          fits, and there is nothing to ask. Since 3.8.2 AICommit checks that first. With room for 190,000
          tokens, that covers commits up to about 190 KB.
        </p>
        <figure className={styles.figure}>
          <PerfDiff items={only('token-counts')} />
        </figure>
      </>
    ),
  },
  {
    id: 'no-gain',
    title: 'Where you won’t notice a difference',
    body: (
      <ul className={styles.list}>
        <li>
          <strong>One changed file.</strong> There is nothing to batch: <Value of="files-1" is="before" />{' '}
          before, <Value of="files-1" is="after" /> after.
        </li>
        <li>
          <strong>Generating again for the same 40 files.</strong> The IDE still has the old versions in
          memory: <Value of="repeat-run" is="before" /> before, <Value of="repeat-run" is="after" /> after.
        </li>
        <li>
          <strong>A commit too big for that byte check.</strong> Claude and Gemini still have to count its
          tokens.
        </li>
      </ul>
    ),
  },
  {
    id: 'not-tested',
    title: 'What we haven’t tested',
    body: (
      <ul className={styles.list}>
        <li>Windows and Linux. Every number comes from one Mac.</li>
        <li>IDE versions other than the one in the table, and other versions of Git.</li>
        <li>Projects with several Git roots, submodules or Git LFS.</li>
        <li>The whole wait until a message appears, which also depends on your provider and model.</li>
        <li>Other commit message tools. Nothing here says how AICommit compares with them.</li>
      </ul>
    ),
  },
];

import data from '@/lib/performance-data.json';
import posts from '@/lib/blog-posts.json';
import { SHOW_DRAFTS } from '@/lib/drafts';
import type { Unit } from '@/lib/performance-format';

/**
 * Every performance number on the site comes from performance-data.json, so the
 * home page and the blog can't disagree. `null` means "not measured yet".
 */

export type Measurement = {
  id: string;
  label: string;
  detail?: string;
  unit: Unit;
  before: number | null;
  after: number | null;
  /** The release that "before" was measured on. */
  baseline?: string | null;
  /** The release that has the improvement, or "unreleased". */
  release?: string | null;
};

export type Environment = Record<
  'machine' | 'ide' | 'git' | 'repositories' | 'method' | 'date',
  string | null
>;

export const ENVIRONMENT: Environment = data.environment;

export const MEASUREMENTS = data.measurements as readonly Measurement[];

export const FILE_COUNTS: readonly Measurement[] = data.fileCounts.map(({ files, before, after }) => ({
  id: `files-${files}`,
  label: files === 1 ? '1 file' : `${files} files`,
  unit: 'ms',
  before,
  after,
}));

/** The same files again, while the IDE still has their old versions in memory. */
export const REPEAT_RUN: Measurement = { id: 'repeat-run', label: 'Again', unit: 'ms', ...data.repeatRun };

const measured = (item: Measurement) => item.before !== null && item.after !== null;

/** The article has the method and the limits, so the numbers don't go live before it does. */
const ARTICLE_PUBLISHED = posts.some(({ slug, published }) => slug === 'making-aicommit-faster' && published);

export const PERFORMANCE_READY =
  ARTICLE_PUBLISHED &&
  MEASUREMENTS.every((item) => measured(item) && item.baseline && item.release) &&
  FILE_COUNTS.every(measured) &&
  measured(REPEAT_RUN) &&
  Object.values(ENVIRONMENT).every(Boolean);

export const SHOW_PERFORMANCE = PERFORMANCE_READY || SHOW_DRAFTS;

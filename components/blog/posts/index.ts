import type { PostSection } from './types';
import { MAKING_AICOMMIT_FASTER } from './making-aicommit-faster';

/** Bodies by slug. Titles, descriptions and dates are in lib/blog-posts.json. */
export const POST_SECTIONS: Record<string, readonly PostSection[]> = {
  'making-aicommit-faster': MAKING_AICOMMIT_FASTER,
};

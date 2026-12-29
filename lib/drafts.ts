/**
 * Unfinished content (a blog post without a publish date, a comparison with
 * unmeasured values) shows up in `next dev`, and in a build made with
 * NEXT_PUBLIC_SHOW_DRAFTS=1. A normal production build has no page or link for
 * it, but the text is still in the public JS files: keep secrets out of drafts.
 */
export const SHOW_DRAFTS =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SHOW_DRAFTS === '1';

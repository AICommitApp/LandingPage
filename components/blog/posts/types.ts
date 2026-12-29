import type { ReactNode } from 'react';

/** One heading of a post. The page builds its table of contents from these. */
export type PostSection = { id: string; title: string; body: ReactNode };

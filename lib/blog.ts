import posts from '@/lib/blog-posts.json';
import { SHOW_DRAFTS } from '@/lib/drafts';
import { HOME_URL, SITE_URL, SITE_NAME } from '@/lib/seo';

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO date. `null` keeps the post out of production. */
  published: string | null;
  updated: string | null;
};

export const BLOG_PATH = '/blog';
export const BLOG_TITLE = 'AICommit blog | How the plugin is built';
export const BLOG_DESCRIPTION =
  'Notes on building the AICommit plugin for JetBrains IDEs: what changed, why, and the measurements behind it.';

/** Newest first, drafts on top. */
export const BLOG_POSTS: readonly BlogPost[] = (posts as BlogPost[])
  .filter((post) => post.published || SHOW_DRAFTS)
  .sort((a, b) => (b.published ?? '9999').localeCompare(a.published ?? '9999'));

export const HAS_BLOG = BLOG_POSTS.length > 0;

export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`;

export const findPost = (slug: string) => BLOG_POSTS.find((post) => post.slug === slug);

export const postStructuredData = (post: BlogPost) => {
  const url = `${SITE_URL}${postPath(post.slug)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.description,
    inLanguage: 'en',
    ...(post.published && {
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
    }),
    author: { '@type': 'Organization', '@id': `${HOME_URL}#organization`, name: SITE_NAME, url: HOME_URL },
    publisher: { '@id': `${HOME_URL}#organization` },
  };
};

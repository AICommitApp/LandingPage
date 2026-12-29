import type { GetStaticProps } from 'next';
import Link from 'next/link';
import { BlogShell } from '@/components/blog/BlogShell';
import { PostDate } from '@/components/blog/PostDate';
import styles from '@/components/blog/blog.module.css';
import home from '@/components/home/home.module.css';
import { SeoHead } from '@/components/landing/SeoHead';
import { BLOG_DESCRIPTION, BLOG_PATH, BLOG_POSTS, BLOG_TITLE, HAS_BLOG, postPath } from '@/lib/blog';

const BlogIndex = () => (
  <>
    <SeoHead title={BLOG_TITLE} description={BLOG_DESCRIPTION} path={BLOG_PATH} themeColor="#17181b" />
    <BlogShell>
      <div className={home.container}>
        <header className={styles.head}>
          <h1 className={styles.title}>Blog</h1>
          <p className={styles.summary}>What we change in AICommit, why, and the measurements behind it.</p>
        </header>
        <ul className={styles.posts}>
          {BLOG_POSTS.map((post) => (
            <li key={post.slug} className={styles.post}>
              <p className={styles.meta}>
                <PostDate post={post} />
              </p>
              <div>
                <h2>
                  <Link href={postPath(post.slug)}>{post.title}</Link>
                </h2>
                <p className={styles.postSummary}>{post.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </BlogShell>
  </>
);

export const getStaticProps: GetStaticProps = () => (HAS_BLOG ? { props: {} } : { notFound: true });

export default BlogIndex;

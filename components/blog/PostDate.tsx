import { formatDate } from '@/components/home/data';
import type { BlogPost } from '@/lib/blog';
import styles from './blog.module.css';

export const PostDate = ({ post }: { post: BlogPost }) => {
  if (!post.published) return <span className={styles.draft}>Draft, not in production</span>;
  return (
    <>
      <time dateTime={post.published}>{formatDate(post.published)}</time>
      {post.updated ? (
        <>
          , updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
        </>
      ) : null}
    </>
  );
};

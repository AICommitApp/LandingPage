import type { GetStaticPaths, GetStaticProps } from 'next';
import { BlogShell } from '@/components/blog/BlogShell';
import { PostDate } from '@/components/blog/PostDate';
import { POST_SECTIONS } from '@/components/blog/posts';
import styles from '@/components/blog/blog.module.css';
import home from '@/components/home/home.module.css';
import { SeoHead } from '@/components/landing/SeoHead';
import { BLOG_POSTS, findPost, postPath, postStructuredData, type BlogPost } from '@/lib/blog';

type Props = { post: BlogPost };

const PostPage = ({ post }: Props) => {
  const sections = POST_SECTIONS[post.slug];
  return (
    <>
      <SeoHead
        title={`${post.title} | AICommit`}
        description={post.description}
        path={postPath(post.slug)}
        type="article"
        themeColor="#17181b"
        structuredData={postStructuredData(post)}
      />
      <BlogShell>
        <article className={home.container}>
          <header className={styles.head}>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.summary}>{post.description}</p>
            <p className={styles.meta}>
              <PostDate post={post} />
            </p>
          </header>
          <div className={styles.body}>
            <nav aria-labelledby="contents-title" className={styles.contents}>
              <p id="contents-title">On this page</p>
              <ol>
                {sections.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <div>
              {sections.map(({ id, title, body }) => (
                <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
                  <h2 id={`${id}-title`}>{title}</h2>
                  {body}
                </section>
              ))}
            </div>
          </div>
        </article>
      </BlogShell>
    </>
  );
};

export const getStaticPaths: GetStaticPaths = () => ({
  paths: BLOG_POSTS.map(({ slug }) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = ({ params }) => {
  const post = findPost(String(params?.slug));
  return post ? { props: { post } } : { notFound: true };
};

export default PostPage;

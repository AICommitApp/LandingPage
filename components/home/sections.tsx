import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  DOWNLOAD_COUNT,
  LAST_UPDATED,
  MARKETPLACE_RATING,
  MARKETPLACE_RATING_COUNT,
} from '@/lib/constants';
import { COMMUNITY_URL, MARKETPLACE_REVIEWS_URL, MARKETPLACE_URL } from '@/lib/seo';
import { BLOG_PATH, HAS_BLOG } from '@/lib/blog';
import { SHOW_PERFORMANCE } from '@/lib/performance';
import { INNER_PAGE_LINKS } from '@/lib/site-pages';
import { HOME_QUESTIONS, HOME_RELEASES, PROVIDERS, formatDate } from './data';
import { Logo } from './Logo';
import { Heading } from './Heading';
import { InstallButton } from './InstallButton';
import { useReveal } from './useReveal';
import styles from './home.module.css';

const NAV = [
  ...(SHOW_PERFORMANCE ? [{ label: 'Performance', href: '#performance' }] : []),
  { label: 'Formats', href: '#features' },
  { label: 'Providers', href: '#providers' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Releases', href: '#releases' },
];

/** The links are sections of the home page, so other pages have to go there first. */
export const HomeHeader = ({ onHome = true }: { onHome?: boolean }) => (
  <header className={styles.header}>
    <div className={styles.headerInner}>
      <Link href="/" className={styles.logo}>
        <Image src="/favicon.svg" alt="" width={34} height={34} unoptimized priority />
        AICommit
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        {NAV.map((item) => (
          <a key={item.href} href={onHome ? item.href : `/${item.href}`}>
            {item.label}
          </a>
        ))}
        {HAS_BLOG ? <Link href={BLOG_PATH}>Blog</Link> : null}
      </nav>
    </div>
  </header>
);

export const Proof = () => (
  <div className={styles.proof}>
    <span>
      <strong>{DOWNLOAD_COUNT.toLocaleString('en-US')}</strong> installs on JetBrains Marketplace
    </span>
    <span>
      <strong>{MARKETPLACE_RATING} out of 5</strong> from {MARKETPLACE_RATING_COUNT} ratings
    </span>
    <span>
      <strong>{HOME_RELEASES[0].version}</strong> released {formatDate(HOME_RELEASES[0].date)}
    </span>
    <span className={styles.proofDate}>As of {formatDate(LAST_UPDATED)}</span>
  </div>
);

export const Providers = () => (
  <section id="providers" className={styles.sectionJoined}>
    <div className={styles.container}>
      <div className={styles.ruled}>
        <Heading>Bring your own provider</Heading>
        <p className={styles.lead}>
          AICommit doesn&apos;t run or resell a model. Add your API key, or point it at Ollama. You can switch
          provider and model from the tool window.
        </p>
      </div>
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Supported providers">
        <table className={`${styles.table} ${styles.providerTable}`}>
          <thead>
            <tr>
              <th scope="col">Provider</th>
              <th scope="col">Default model in 3.10</th>
              <th scope="col">Where the staged diff goes</th>
            </tr>
          </thead>
          <tbody>
            {PROVIDERS.map(({ name, Icon, model, modelIsId, endpoint }) => (
              <tr key={name}>
                <th scope="row">
                  <span className={styles.providerName}>
                    {Icon ? <Icon size={24} aria-hidden="true" /> : <span className={styles.providerSlot} aria-hidden="true" />}
                    {name}
                  </span>
                </th>
                <td className={modelIsId ? styles.mono : undefined}>{model}</td>
                <td>{endpoint}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);

const REAL_COMMITS: readonly { name: string; text: ReactNode }[] = [
  {
    name: 'Large diffs',
    text: 'Split into parts that fit the model. Version 3.8.2 made this faster, with fewer round trips to your provider.',
  },
  {
    name: 'Oversized files',
    text: "A file that is too big or can't be read is described by a summary, so the rest of the commit still gets a message.",
  },
  {
    name: 'New and renamed files',
    text: 'Their text changes are part of what the model reads, with paths relative to the project.',
  },
  {
    name: 'History',
    text: 'Each project keeps its own generated messages, so you can go back to an earlier one.',
  },
  {
    name: 'Keyboard',
    text: (
      <>
        On a Mac, <kbd>⌘↵</kbd> generates, <kbd>⌘⇧↵</kbd> inserts the message, and <kbd>Esc</kbd> stops.
      </>
    ),
  },
  {
    name: 'Interface languages',
    text: (
      <>
        English, <span lang="zh-CN">简体中文</span>, <span lang="ja">日本語</span> and{' '}
        <span lang="ko">한국어</span>.
      </>
    ),
  },
];

export const RealCommits = () => (
  <section className={styles.section}>
    <div className={`${styles.container} ${styles.aside}`}>
      <div>
        <Heading>How it handles real commits</Heading>
        <p className={styles.lead}>
          Most commits aren&apos;t as tidy as the samples above. Here is what happens with the rest, and what
          else is in the plugin.
        </p>
      </div>
      <dl className={styles.rows}>
        {REAL_COMMITS.map((item) => (
          <div key={item.name}>
            <dt>{item.name}</dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

// Marketplace, 29 December 2026. Must add up to MARKETPLACE_RATING_COUNT.
const STARS = [
  { stars: 5, count: 10 },
  { stars: 4, count: 4 },
  { stars: 3, count: 1 },
] as const;

export const Quote = () => {
  const bars = useReveal<HTMLUListElement>();
  return (
    // Inner pages link to /#reviews.
    <section id="reviews" className={`${styles.section} ${styles.tint}`}>
      <div className={`${styles.container} ${styles.quote}`}>
        <figure>
          <blockquote>“Really smooth. One click and the commit is basically done.”</blockquote>
          <figcaption>dag***830 on JetBrains Marketplace, April 2023. Translated from Chinese.</figcaption>
        </figure>
        <div>
          <p>{MARKETPLACE_RATING_COUNT} ratings on JetBrains Marketplace</p>
          <ul ref={bars} className={styles.stars}>
            {STARS.map(({ stars, count }, index) => (
              <li key={stars} style={{ '--i': index } as CSSProperties}>
                <span>{stars} stars</span>
                <span className={styles.starTrack} aria-hidden="true">
                  <span style={{ width: `${(count / STARS[0].count) * 100}%` }} />
                </span>
                <span>{count}</span>
              </li>
            ))}
          </ul>
          <a href={MARKETPLACE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
            Read the reviews
          </a>
        </div>
      </div>
    </section>
  );
};

const PLANS = [
  { name: 'Personal', who: 'You pay for it yourself', prices: ['$1', '$10', '$8', '$6'] },
  { name: 'Commercial', who: 'Your company pays', prices: ['$3', '$30', '$24', '$18'] },
] as const;

export const Pricing = () => (
  <section id="pricing" className={styles.section}>
    <div className={styles.container}>
      <div className={styles.split}>
        <Heading>$1 a month for yourself, $3 for work</Heading>
        <p>
          Both start with a 30-day free trial. Licenses are per user, sold through JetBrains Marketplace, and
          yearly plans get cheaper each time you renew, up to the third year.
        </p>
      </div>
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="License prices">
        <table className={`${styles.table} ${styles.priceTable}`}>
          <thead>
            <tr>
              <th scope="col">License</th>
              <th scope="col">Monthly</th>
              <th scope="col">Year one</th>
              <th scope="col">Year two</th>
              <th scope="col">Year three on</th>
            </tr>
          </thead>
          <tbody>
            {PLANS.map((plan) => (
              <tr key={plan.name}>
                <th scope="row">
                  <span className={styles.planName}>{plan.name}</span>
                  <span className={styles.planWho}>{plan.who}</span>
                </th>
                {plan.prices.map((price, index) => (
                  <td key={index}>{price}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.finePrint}>
        Year one to three are yearly plans. US prices before tax. Your provider bills you for model usage
        separately. A local Ollama model has no usage fee.
      </p>
    </div>
  </section>
);

export const Releases = () => (
  <section id="releases" className={styles.sectionJoined}>
    <div className={styles.container}>
      <div className={`${styles.ruled} ${styles.aside}`}>
        <div>
          <Heading>Six releases since September</Heading>
          <Link href="/changelog" className={styles.textLink}>
            Full changelog
          </Link>
        </div>
        <ol className={styles.rows}>
          {HOME_RELEASES.map((release) => (
            <li key={release.version}>
              <div>
                <strong className={styles.version}>{release.version}</strong>
                <time dateTime={release.date}>{formatDate(release.date)}</time>
              </div>
              <p>{release.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export const Questions = () => (
  // Inner pages link to /#compatibility-faq.
  <section id="compatibility-faq" className={`${styles.section} ${styles.tint}`}>
    <div className={`${styles.container} ${styles.aside}`}>
      <Heading>Questions</Heading>
      <div className={styles.questions}>
        {HOME_QUESTIONS.map((item, index) => (
          <details key={item.question} open={index === 0}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export const FinalCall = () => (
  <section className={`${styles.section} ${styles.dark} ${styles.final}`}>
    <div className={`${styles.container} ${styles.finalInner}`}>
      <div className={styles.finalText}>
        <Heading large>Try it on your next commit</Heading>
        <p>
          In your IDE, open Settings, Plugins, Marketplace and search for AICommit. Add a provider, stage a
          change and generate.
        </p>
        <InstallButton location="final_cta" />
      </div>
      <Logo className={styles.finalLogo} />
    </div>
  </section>
);

const OUTSIDE_LINKS = [
  { label: 'Marketplace', href: MARKETPLACE_URL },
  { label: 'Support on GitHub', href: COMMUNITY_URL },
  { label: 'License agreement', href: `${COMMUNITY_URL}blob/main/EULA.md` },
] as const;

export const HomeFooter = () => (
  <footer className={styles.footer}>
    <div className={styles.footerInner}>
      <span className={styles.footerLogo}>
        <Image src="/favicon.svg" alt="" width={30} height={30} unoptimized />
        AICommit
      </span>
      <nav aria-label="Footer" className={styles.footerNav}>
        {INNER_PAGE_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
        {OUTSIDE_LINKS.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  </footer>
);

import { PerfHeadline } from '@/components/performance/PerfHeadline';
import { PerfSection } from '@/components/performance/PerfSection';
import { homeFontVariables } from '@/lib/home-fonts';
import { DiffScene } from './DiffScene';
import { Formats } from './Formats';
import { IdeDemo } from './IdeDemo';
import { IdeMarquee } from './IdeMarquee';
import { InstallButton } from './InstallButton';
import { Privacy } from './Privacy';
import {
  FinalCall,
  HomeFooter,
  HomeHeader,
  Pricing,
  Proof,
  Providers,
  Questions,
  Quote,
  RealCommits,
  Releases,
} from './sections';
import styles from './home.module.css';

export const HomePage = () => (
  <div className={`${homeFontVariables} ${styles.home}`}>
    <a href="#main-content" className={styles.skip}>
      Skip to main content
    </a>
    <HomeHeader />
    <main id="main-content">
      <section className={styles.dark}>
        <div className={`${styles.container} ${styles.hero}`}>
          <h1 className={styles.h1}>AI commit messages for JetBrains IDEs</h1>
          <div className={styles.heroRow}>
            <p className={styles.heroLead}>
              AICommit reads your staged changes and writes the commit message inside the IDE. You choose the
              provider and the model, and you review the text before it goes in.
            </p>
            <div className={styles.heroCall}>
              <InstallButton location="hero" />
              <span>30-day free trial, then from $1 a month</span>
            </div>
          </div>
          <PerfHeadline />
        </div>
        <DiffScene />
      </section>
      <PerfSection />
      <section className={styles.yellow}>
        <div className={`${styles.container} ${styles.demo}`}>
          <IdeDemo />
          <Proof />
        </div>
      </section>
      <IdeMarquee />
      <Formats />
      <Providers />
      <Privacy />
      <RealCommits />
      <Quote />
      <Pricing />
      <Releases />
      <Questions />
      <FinalCall />
    </main>
    <HomeFooter />
  </div>
);

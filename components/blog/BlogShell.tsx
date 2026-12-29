import type { ReactNode } from 'react';
import { FinalCall, HomeFooter, HomeHeader } from '@/components/home/sections';
import home from '@/components/home/home.module.css';
import { homeFontVariables } from '@/lib/home-fonts';

/** Header, footer and closing call of the home page around a blog page. */
export const BlogShell = ({ children }: { children: ReactNode }) => (
  <div className={`${homeFontVariables} ${home.home}`}>
    <a href="#main-content" className={home.skip}>
      Skip to main content
    </a>
    <HomeHeader onHome={false} />
    <main id="main-content">
      {children}
      <FinalCall />
    </main>
    <HomeFooter />
  </div>
);

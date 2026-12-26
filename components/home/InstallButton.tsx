import { trackEvent } from '@/lib/analytics';
import { MARKETPLACE_URL } from '@/lib/seo';
import styles from './home.module.css';

export const InstallButton = ({ location }: { location: string }) => (
  <a
    href={MARKETPLACE_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={styles.install}
    onClick={() => trackEvent('click_install_plugin', { location })}
  >
    {/* The logo's screen: the diff bars stretch when you point at the button. */}
    <span className={styles.installMouth} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
    Install Plugin
  </a>
);

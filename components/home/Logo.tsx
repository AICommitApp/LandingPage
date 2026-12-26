import { useId } from 'react';
import styles from './home.module.css';

/** The plugin's logo as inline SVG, so its diff bars can react to the pointer. Same shapes as favicon.svg. */
export const Logo = ({ className = '' }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 256 256" className={`${styles.logoMark} ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="128" y1="14.6" x2="128" y2="241.4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2E607" />
          <stop offset="1" stopColor="#D79535" />
        </linearGradient>
      </defs>
      <g className={styles.logoHop}>
        <ellipse cx="54.8" cy="230.5" rx="19.7" ry="24.6" transform="rotate(71.54 54.8 230.5)" fill="#F2C94C" />
        <ellipse cx="195.9" cy="233" rx="19.7" ry="24.6" transform="rotate(-71.54 195.9 233)" fill="#F2C94C" />
        <path
          d="M256 141.357C256 211.349 198.692 241.374 128 241.374S0 211.349 0 141.357C0 71.365 57.308 14.626 128 14.626s128 56.74 128 126.731Z"
          fill={`url(#${id})`}
        />
        <rect x="47.08" y="91.9" width="161.85" height="126.84" rx="5.9" fill="#333" />
        <rect x="59.22" y="101.07" width="78.77" height="19.08" fill="#FF0500" data-bar="short" />
        <rect x="59.22" y="129.84" width="128.89" height="19.08" fill="#00FA15" data-bar="long" />
        <rect x="59.22" y="158.62" width="78.77" height="19.08" fill="#FF0500" data-bar="short" />
        <rect x="59.22" y="187.39" width="128.89" height="19.08" fill="#00FA15" data-bar="long" />
        <ellipse cx="71.7" cy="62.3" rx="16.9" ry="22" fill="#F2F2F2" />
        <ellipse cx="178.8" cy="62.3" rx="16.9" ry="22" fill="#F2F2F2" />
      </g>
    </svg>
  );
};

import Link from 'next/link';
import { BrandMark } from './BrandMark';
import { StudioClock } from './StudioClock';
import { STUDIO_EMAIL } from '@/data/studio';
import styles from './SiteFooter.module.css';

const footerLinks = [
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Blueprints' },
  { href: '/process', label: 'Process' },
  { href: '/stack', label: 'Technology stack' },
  { href: '/faq', label: 'FAQ' },
];

const serviceLinks = [
  { href: '/services', label: 'AI agents' },
  { href: '/services', label: 'Custom chatbots' },
  { href: '/services', label: 'RAG systems' },
  { href: '/services', label: 'Workflow automation' },
  { href: '/services', label: 'Python & APIs' },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`site-container ${styles.topGrid}`}>
        <div className={styles.brandBlock}>
          <Link href="/" className={styles.brandLine} aria-label="AI Dev Studio back to top">
            <BrandMark size={40} />
            <span>AI Dev Studio</span>
          </Link>
          <p className={styles.brandText}>
            AI-powered software development, machine learning, and business automation—engineered for production, designed for real teams.
          </p>
          <div className={styles.clock}>
            <StudioClock />
          </div>
        </div>

        <div className={styles.linksGrid}>
          <div>
            <span className={styles.linkGroupTitle}>Explore</span>
            <ul className={styles.linkList}>
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} scroll={false}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className={styles.linkGroupTitle}>Capabilities</span>
            <ul className={styles.linkList}>
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} scroll={false}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className={styles.linkGroupTitle}>Start a conversation</span>
            <ul className={styles.linkList}>
              <li>
                <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>
              </li>
              <li>
                <Link href="/contact">Contact the studio</Link>
              </li>
              <li>
                <Link href="/planner" scroll={false}>
                  Project planner
                </Link>
              </li>
              <li>
                <Link href="/">Back to top ↑</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className={`site-container ${styles.networkBand}`} aria-hidden="true">
        <svg className={styles.networkSvg} viewBox="0 0 760 112" fill="none">
          <g stroke="#41414e" strokeWidth="2">
            <path d="M28 58H138L214 24H352L444 68H584L656 30H734" />
            <path d="M138 58l62 34h152M444 68l58 24h82M352 24l92 44" />
          </g>
          <g>
            {[
              [28, 58, '#ffd97d'],
              [138, 58, '#8ab2d1'],
              [214, 24, '#aaf7b3'],
              [200, 92, '#c6a1ce'],
              [352, 24, '#8ac1a0'],
              [444, 68, '#ffd97d'],
              [502, 92, '#ffc09a'],
              [584, 68, '#8ab2d1'],
              [656, 30, '#c6a1ce'],
              [734, 30, '#aaf7b3'],
            ].map(([cx, cy, color], index) => (
              <g key={index}>
                <circle cx={Number(cx)} cy={Number(cy)} r="10" fill="#141416" stroke={String(color)} strokeWidth="2.5" />
                <circle cx={Number(cx)} cy={Number(cy)} r="3.5" fill={String(color)} />
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className={`site-container ${styles.wordmarkWrap}`} aria-hidden="true">
        <svg
          className={styles.wordmark}
          viewBox="0 0 1000 124"
          preserveAspectRatio="xMidYMid meet"
          role="presentation"
          focusable="false"
        >
          <text x="0" y="120" textLength="1000" lengthAdjust="spacing">
            AI DEV STUDIO
          </text>
        </svg>
      </div>

      <div className="site-container">
        <div className={styles.bottomBar}>
          <span>© 2026 AI DEV STUDIO. ALL RIGHTS RESERVED.</span>
          <div className={styles.legalLinks}>
            <Link href="/privacy">PRIVACY POLICY</Link>
            <Link href="/terms">TERMS OF SERVICE</Link>
            <Link href="/">BACK TO TOP ↑</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

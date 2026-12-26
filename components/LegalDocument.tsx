import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { STUDIO_EMAIL } from '@/data/studio';
import styles from './LegalDocument.module.css';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: Array<{ lead?: string; text: string }>;
}

interface LegalDocumentProps {
  kicker: string;
  title: string;
  lead: string;
  effectiveDate: string;
  lastUpdated: string;
  sections: LegalSection[];
  alternateHref: string;
  alternateLabel: string;
  noteText: string;
}

export function LegalDocument({
  kicker,
  title,
  lead,
  effectiveDate,
  lastUpdated,
  sections,
  alternateHref,
  alternateLabel,
  noteText,
}: LegalDocumentProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className={`${styles.hero} grid-rail-surface`}>
          <div className="site-container">
            <div className={`mono-label ${styles.topRule}`}>
              <span>{kicker}</span>
              <span>AI Dev Studio · Legal</span>
            </div>

            <div className={styles.headerGrid}>
              <h1 className={styles.title}>{title}</h1>
              <p className={styles.lead}>{lead}</p>
            </div>

            <div className={styles.metaRow}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Effective date</span>
                <span className={styles.metaValue}>{effectiveDate}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Last updated</span>
                <span className={styles.metaValue}>{lastUpdated}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Contact</span>
                <a className={`${styles.metaValue} ${styles.inlineLink}`} href={`mailto:${STUDIO_EMAIL}`}>
                  {STUDIO_EMAIL}
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.body}>
          <div className="site-container">
            <div className={styles.layout}>
              <nav className={styles.toc} aria-label="On this page">
                <span className={styles.tocTitle}>Contents</span>
                <ol className={styles.tocList}>
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className={styles.tocLink}>
                        <span className={styles.tocNum}>{String(index + 1).padStart(2, '0')}</span>
                        <span>{section.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <article className={styles.content}>
                {sections.map((section, index) => (
                  <section key={section.id} id={section.id} className={styles.section}>
                    <h2 className={styles.sectionHeading}>
                      <span className={styles.sectionNum}>{String(index + 1).padStart(2, '0')}</span>
                      <span>{section.heading}</span>
                    </h2>
                    {section.paragraphs?.map((paragraph) => (
                      <p key={paragraph} className={styles.paragraph}>
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && (
                      <ul className={styles.list}>
                        {section.bullets.map((bullet) => (
                          <li key={`${bullet.lead ?? ''}-${bullet.text}`}>
                            {bullet.lead ? <strong>{bullet.lead}: </strong> : null}
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}

                <div className={styles.noteCard}>
                  <span className={styles.noteTitle}>Questions or requests</span>
                  <p className={styles.noteText}>{noteText}</p>
                  <div className={styles.crossLinks}>
                    <a href={`mailto:${STUDIO_EMAIL}`} className={styles.inlineLink}>
                      {STUDIO_EMAIL}
                    </a>
                    <Link href="/contact" className={styles.inlineLink}>
                      Contact the studio
                    </Link>
                    <Link href={alternateHref} className={styles.inlineLink}>
                      {alternateLabel}
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

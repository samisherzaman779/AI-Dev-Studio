import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactForm } from '@/components/ContactForm';
import { SITE_NAME, SITE_OG_ALT, SITE_URL, absoluteUrl, serializeJsonLd } from '@/lib/seo';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Send AI Dev Studio a short brief and get architecture direction, phased milestones and a transparent cost shape. Replied to by the engineers who would build it.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: absoluteUrl('/contact'),
    siteName: SITE_NAME,
    title: 'Contact — AI Dev Studio',
    description:
      'Tell us about the workflow, product or bottleneck you want to automate. An engineer reads every brief.',
    images: [
      {
        url: absoluteUrl('/opengraph-image'),
        width: 1200,
        height: 630,
        alt: SITE_OG_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact — AI Dev Studio',
    description:
      'Tell us about the workflow, product or bottleneck you want to automate. An engineer reads every brief.',
    images: [
      {
        url: absoluteUrl('/twitter-image'),
        width: 1200,
        height: 630,
        alt: SITE_OG_ALT,
      },
    ],
  },
};

const contactJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      '@id': `${absoluteUrl('/contact')}#contactpage`,
      url: absoluteUrl('/contact'),
      name: 'Contact — AI Dev Studio',
      description:
        'Send AI Dev Studio a short brief and get architecture direction, phased milestones and a transparent cost shape.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Contact',
          item: absoluteUrl('/contact'),
        },
      ],
    },
  ],
};

const facts = [
  { label: 'Reply window', value: '1–2 business days' },
  { label: 'Studio', value: 'Remote · worldwide' },
  { label: 'First call', value: 'With the builders' },
];

const steps = [
  {
    title: 'Technical review',
    body: 'Your brief is read against systems we have already shipped. We flag the unclear parts instead of guessing at them.',
  },
  {
    title: 'Concrete reply',
    body: 'Recommended architecture, phased milestones, team shape and an honest commercial range — not a brochure.',
  },
  {
    title: 'Short working session',
    body: 'Only if it is useful. You meet the engineers who would build the system, with no handover to a sales team.',
  },
];

const inclusions = [
  'The workflow as it runs today, and which tools are involved.',
  'Where the data lives and who can grant access to it.',
  'What a successful outcome looks like, measured.',
  'Any deadline, compliance rule or system you cannot move.',
];

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactJsonLd) }}
      />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className={`${styles.hero} grid-rail-surface`}>
          <div className="site-container">
            <div className={`mono-label ${styles.topRule}`}>
              <span>Contact</span>
              <span>
                <span className="live-dot" style={{ marginRight: 10, verticalAlign: 'middle' }} />
                Accepting new engagements
              </span>
            </div>

            <div className={styles.headerGrid}>
              <h1 className={styles.title}>Start with the problem, not the model.</h1>
              <p className={styles.lead}>
                Describe the workflow, product or bottleneck. Your message goes straight to the studio inbox, and an
                engineer answers it with architecture direction rather than a sales sequence.
              </p>
            </div>

            <ul className={styles.facts}>
              {facts.map((fact) => (
                <li key={fact.label} className={styles.fact}>
                  <span className={styles.factLabel}>{fact.label}</span>
                  <span className={styles.factValue}>{fact.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.body} aria-labelledby="contact-form-heading">
          <div className="site-container">
            <h2 id="contact-form-heading" className={styles.srOnly}>
              Send a message to AI Dev Studio
            </h2>

            <div className={styles.layout}>
              <aside className={styles.infoCol}>
                <span className={styles.blockTitle}>What happens next</span>
                <ol className={styles.steps}>
                  {steps.map((step, index) => (
                    <li key={step.title} className={styles.step}>
                      <span className={styles.stepNo}>0{index + 1}</span>
                      <div>
                        <span className={styles.stepTitle}>{step.title}</span>
                        <p className={styles.stepText}>{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <span className={styles.blockTitle}>Helpful to include</span>
                <ul className={styles.inclusions}>
                  {inclusions.map((item) => (
                    <li key={item} className={styles.inclusion}>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className={styles.note}>
                  <span className={styles.noteLabel}>Already have a scope?</span>
                  <p className={styles.noteText}>
                    The project planner on the home page turns your answers into a downloadable brief with an indicative
                    timeline and team shape, then sends it here for you.
                  </p>
                  <Link href="/planner" scroll={false} className={styles.noteLink}>
                    Open the project planner
                  </Link>
                </div>
              </aside>

              <div className={styles.formCol}>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

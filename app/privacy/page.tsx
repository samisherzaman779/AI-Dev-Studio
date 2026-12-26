import type { Metadata } from 'next';
import { LegalDocument, type LegalSection } from '@/components/LegalDocument';
import { SITE_NAME, SITE_OG_ALT, SITE_URL, absoluteUrl, serializeJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Privacy Policy';
const PAGE_DESCRIPTION =
  'Learn how AI Dev Studio handles contact inquiries, chat widget messages, analytics, cookies, and data privacy across our website and services.';
const EFFECTIVE_DATE = 'December 26, 2026';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: absoluteUrl('/privacy'),
    siteName: SITE_NAME,
    title: `${PAGE_TITLE} — ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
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
    title: `${PAGE_TITLE} — ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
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

const privacyJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${absoluteUrl('/privacy')}#webpage`,
      url: absoluteUrl('/privacy'),
      name: `${PAGE_TITLE} — ${SITE_NAME}`,
      description: PAGE_DESCRIPTION,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: PAGE_TITLE, item: absoluteUrl('/privacy') },
      ],
    },
  ],
};

const sections: LegalSection[] = [
  {
    id: 'overview',
    heading: 'Overview',
    paragraphs: [
      'AI Dev Studio respects your privacy. This Privacy Policy explains what information we collect when you visit ai-dev-studioo.vercel.app, use our interactive project planner or AI assistant widget, or send us an inquiry, and how we use and protect that information.',
      'By using this website, you acknowledge the practices described below. For client engineering engagements, project-specific data-processing terms and confidentiality obligations are governed by a separate written agreement.',
    ],
  },
  {
    id: 'information-collected',
    heading: 'Information We Collect',
    paragraphs: [
      'We aim to collect only the information needed to respond to your request, operate the website reliably, and understand overall site usage:',
    ],
    bullets: [
      {
        lead: 'Contact & project planner details',
        text: 'Your name, email address, company name (optional), selected services, timeline, budget range, and project description when you submit a form or brief.',
      },
      {
        lead: 'Assistant chat messages',
        text: 'Messages you enter into the on-site AI chat widget so we can generate relevant responses about AI Dev Studio capabilities. Please do not submit passwords, payment details, or sensitive regulated data through the chat widget.',
      },
      {
        lead: 'Usage & analytics data',
        text: 'Aggregated technical and interaction data such as pages visited, browser/device type, approximate region, and referrer information collected via Google Tag Manager / Analytics and standard hosting logs.',
      },
      {
        lead: 'Local browser storage',
        text: 'Temporary session storage used only in your browser to pass a selected service or blueprint into the project planner so you do not have to re-select it.',
      },
    ],
  },
  {
    id: 'how-we-use',
    heading: 'How We Use Information',
    bullets: [
      { text: 'To review project inquiries and respond with architecture guidance, milestones, and commercial estimates.' },
      { text: 'To send you an automated confirmation email with your inquiry reference number when you submit a brief or message.' },
      { text: 'To notify our engineering team internally so inquiries are answered promptly.' },
      { text: 'To measure site performance, improve content clarity, diagnose errors, and protect against spam or abuse.' },
    ],
  },
  {
    id: 'third-party-services',
    heading: 'Storage & Third-Party Services',
    paragraphs: [
      'This website does not store your contact form submissions or project briefs in a public website database. Instead, submissions are transmitted in transit to our delivery channels:',
    ],
    bullets: [
      {
        lead: 'Email delivery (SMTP)',
        text: 'Form submissions are delivered directly to our studio inbox and optionally send you a confirmation reply.',
      },
      {
        lead: 'Internal notifications (Discord webhook)',
        text: 'When enabled, inquiry notifications may be posted to our private internal studio channel alongside email delivery.',
      },
      {
        lead: 'AI chat processing (Groq)',
        text: 'Messages sent through the chat widget are forwarded server-side to our configured LLM provider to generate replies.',
      },
      {
        lead: 'Hosting & analytics (Vercel & Google Tag Manager)',
        text: 'Our website is hosted on Vercel and uses Google Tag Manager (GTM-WZJ8QC9S) to load configured analytics tags.',
      },
    ],
  },
  {
    id: 'cookies',
    heading: 'Cookies & Tracking Technologies',
    paragraphs: [
      'Analytics tags loaded through Google Tag Manager may set cookies or similar identifiers in your browser to measure traffic and engagement. You can control, block, or delete cookies at any time through your browser settings or privacy extensions.',
    ],
  },
  {
    id: 'data-sharing',
    heading: 'Data Sharing & Retention',
    paragraphs: [
      'We do not sell, rent, or trade your personal information to third parties. We share data only with the service providers listed above to operate the website and answer your inquiries, or when required by applicable law.',
      'Inquiry emails are retained only for as long as needed to respond to your request, maintain business correspondence, or fulfill legal obligations.',
    ],
  },
  {
    id: 'security',
    heading: 'Security',
    paragraphs: [
      'We use HTTPS encryption in transit, server-side environment variables for API keys and mail credentials, and least-privilege access practices. However, no method of electronic transmission or storage is completely immune from risk.',
    ],
  },
  {
    id: 'your-rights',
    heading: 'Your Rights & Choices',
    paragraphs: [
      'Depending on your location, you may request access to, correction of, or deletion of personal information you have submitted to us through our contact channels. Email us with your request and reference number (if applicable), and we will respond within a reasonable timeframe.',
    ],
  },
  {
    id: 'children',
    heading: "Children's Privacy",
    paragraphs: [
      'This website and our engineering services are intended for businesses and adults. We do not knowingly collect personal information from anyone under the age of 13.',
    ],
  },
  {
    id: 'changes',
    heading: 'Updates to This Policy',
    paragraphs: [
      'We may update this Privacy Policy periodically as our website, tools, or legal requirements evolve. Changes become effective when posted on this page with an updated date.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(privacyJsonLd) }}
      />
      <LegalDocument
        kicker="Privacy Policy"
        title="How we handle your data."
        lead="Plain-language details on what information AI Dev Studio collects through this website, how inquiries and chat messages are routed, and the choices you have."
        effectiveDate={EFFECTIVE_DATE}
        lastUpdated={EFFECTIVE_DATE}
        sections={sections}
        alternateHref="/terms"
        alternateLabel="Read Terms of Service"
        noteText="If you have questions about this Privacy Policy or want us to update or delete an inquiry you sent, email us directly or use our contact form."
      />
    </>
  );
}

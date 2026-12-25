import { SiteHeader } from '@/components/SiteHeader';
import { HeroSection } from '@/components/HeroSection';
import { ServicesSection } from '@/components/ServicesSection';
import { BlueprintsSection } from '@/components/BlueprintsSection';
import { ProcessSection, StackAndFaqSection } from '@/components/ProcessStackSection';
import { ScopePlanner } from '@/components/ScopePlanner';
import { SiteFooter } from '@/components/SiteFooter';
import { STUDIO_EMAIL, faqs, services } from '@/data/studio';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  absoluteUrl,
  serializeJsonLd,
} from '@/lib/seo';

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl('/icon.svg'),
      image: absoluteUrl('/opengraph-image'),
      description: SITE_DESCRIPTION,
      email: STUDIO_EMAIL,
      areaServed: 'Worldwide',
      serviceType: services.map((service) => service.title),
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: STUDIO_EMAIL,
        url: absoluteUrl('/contact'),
        availableLanguage: ['English'],
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'AI Engineering Services',
        itemListElement: services.map((service, index) => ({
          '@type': 'Offer',
          position: index + 1,
          itemOffered: {
            '@type': 'Service',
            name: service.title,
            description: service.description,
            serviceType: service.shortTitle,
            provider: { '@id': `${SITE_URL}/#organization` },
            areaServed: 'Worldwide',
          },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: 'en-US',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      mainEntity: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <ServicesSection />
        <BlueprintsSection />
        <ProcessSection />
        <StackAndFaqSection />
        <ScopePlanner />
      </main>
      <SiteFooter />
    </>
  );
}

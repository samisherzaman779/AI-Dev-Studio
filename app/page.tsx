import { SiteHeader } from '@/components/SiteHeader';
import { HeroSection } from '@/components/HeroSection';
import { ServicesSection } from '@/components/ServicesSection';
import { BlueprintsSection } from '@/components/BlueprintsSection';
import { ProcessSection, StackAndFaqSection } from '@/components/ProcessStackSection';
import { ScopePlanner } from '@/components/ScopePlanner';
import { SiteFooter } from '@/components/SiteFooter';

export default function HomePage() {
  return (
    <>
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

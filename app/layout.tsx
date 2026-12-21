import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ChatWidget } from '@/components/ChatWidget';
import { SectionScroll } from '@/components/SectionScroll';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AI Dev Studio — Agentic AI, RAG & Custom AI Engineering',
  description:
    'AI Dev Studio builds production-ready AI agents, custom chatbots, RAG systems, business automation, Python backends, web scraping, and API integrations.',
  applicationName: 'AI Dev Studio',
  keywords: [
    'Agentic AI development',
    'AI agents',
    'custom chatbots',
    'RAG systems',
    'workflow automation',
    'Python development',
    'web scraping',
    'API integration',
    'machine learning',
  ],
  openGraph: {
    title: 'AI Dev Studio — AI systems built to do real work.',
    description:
      'An AI engineering studio building agentic systems, RAG, chatbots, automation, and Python software for production.',
    type: 'website',
  },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#191919',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <SectionScroll />
        <ChatWidget />
      </body>
    </html>
  );
}

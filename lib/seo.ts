/**
 * Central SEO configuration for AI Dev Studio.
 *
 * Uses `SITE_URL` (server-side env var) when set so moving from the Vercel
 * domain to a custom domain later requires changing only one environment variable.
 */
export const SITE_URL = (
  process.env.SITE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  'https://ai-dev-studio-roan.vercel.app'
).replace(/\/+$/, '');

export const GOOGLE_SITE_VERIFICATION =
  process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
  'e_2BoUv9bwilP60oWg2CX_YQIgDhS6Cfj48ILO9O19c';

export const BING_SITE_VERIFICATION =
  process.env.BING_SITE_VERIFICATION?.trim() ||
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() ||
  '96369CA413419565DC8092DF14C248B2';

export const GTM_ID = process.env.GTM_ID?.trim() || 'GTM-WZJ8QC9S';

export const SITE_NAME = 'AI Dev Studio';
export const SITE_SHORT_NAME = 'AI Dev';
export const SITE_TAGLINE = 'Agentic AI, RAG & Custom AI Engineering';
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SITE_OG_TITLE = `${SITE_NAME} — AI systems built to do real work.`;
export const SITE_DESCRIPTION =
  'AI Dev Studio builds production AI agents, custom chatbots, RAG systems, workflow automation, Python backends, web scraping, and API integrations.';
export const SITE_OG_DESCRIPTION =
  'An AI engineering studio building agentic systems, RAG pipelines, chatbots, automation, and Python software for production.';
export const SITE_OG_ALT =
  'AI Dev Studio — AI systems built to do the work. Agentic AI, RAG systems, custom chatbots, and workflow automation.';
export const SITE_LAST_MODIFIED = '2026-12-26';

export const SITE_KEYWORDS = [
  'AI Dev Studio',
  'Agentic AI development',
  'AI agent development services',
  'custom AI agents',
  'custom chatbots',
  'RAG systems',
  'retrieval augmented generation',
  'workflow automation',
  'business automation AI',
  'Python AI development',
  'FastAPI backend development',
  'LangGraph development',
  'MCP server development',
  'web scraping services',
  'API integration services',
  'applied machine learning',
  'AI engineering studio',
];

export function absoluteUrl(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? SITE_URL : `${SITE_URL}${normalized}`;
}

/**
 * Safely serialize JSON-LD for inline `<script type="application/ld+json">`.
 * Escapes `<` to prevent XSS per Next.js documentation.
 */
export function serializeJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

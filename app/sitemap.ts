import type { MetadataRoute } from 'next';
import { SITE_LAST_MODIFIED, absoluteUrl } from '@/lib/seo';

/**
 * Only canonical, uniquely rendered routes belong in the sitemap.
 * Clean section paths (/services, /work, /process, /stack, /faq, /planner)
 * rewrite to `/` and declare `/` as their canonical URL so ranking signals
 * stay consolidated on the primary landing page.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl('/'),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: absoluteUrl('/contact'),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/privacy'),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: absoluteUrl('/terms'),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}

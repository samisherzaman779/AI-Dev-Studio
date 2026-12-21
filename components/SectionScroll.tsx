'use client';

import { useEffect } from 'react';
import { pathForSection, sectionForPath } from '@/lib/sections';

const SECTION_LINK = 'a[href^="/"]';

/**
 * Wait for a section to show up — it may only arrive with the next page — then
 * scroll to it.
 *
 * `behavior` is normally left to the CSS (`scroll-behavior`, and its
 * reduced-motion override). A direct visit or a page change should land without
 * animating, so those pass `instant`.
 */
function scrollWhenReady(section: string, instant = false, timeout = 2000) {
  const deadline = performance.now() + timeout;
  const step = () => {
    const target = document.getElementById(section);
    // The mobile drawer locks the body while it closes; wait it out.
    if (target && document.body.style.overflow !== 'hidden') {
      target.scrollIntoView(instant ? { block: 'start', behavior: 'instant' } : { block: 'start' });
      return;
    }
    if (performance.now() < deadline) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
}

/**
 * Keeps the address bar on the section that is in view, and lets every section
 * link work from any page:
 *
 * - a direct visit to `/services` arrives as the home page (see the `rewrites`
 *   entry in next.config.ts), so we scroll to the matching section;
 * - clicking a section link leaves the path in the address bar and scrolls there
 *   by hand, which also covers clicking the link of the section you are already
 *   in — `next/link` would otherwise treat it as a no-op;
 * - while scrolling by hand, the visible section owns the URL.
 */
export function SectionScroll() {
  useEffect(() => {
    const id = sectionForPath(window.location.pathname);
    if (id && id !== 'top') scrollWhenReady(id, true, 1000);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // Leave middle clicks, modified clicks and anything already handled alone.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const href = event.target.closest(SECTION_LINK)?.getAttribute('href');
      const id = href ? sectionForPath(href) : undefined;
      if (!href || !id) return;

      if (document.getElementById(id)) {
        // Capture phase: `next/link` bails out of navigation once the event is
        // already prevented, while every other `onClick` on the link still runs.
        event.preventDefault();
        window.history.replaceState(null, '', href);
        scrollWhenReady(id);
        return;
      }

      // A section that lives on the home page: let `next/link` take us there
      // (it carries the path in the URL), then scroll once it renders.
      if (id !== 'top') scrollWhenReady(id, true);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    // Document order, so the last one past the reading line is the current section.
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[id]')).filter(
      (element) => pathForSection(element.id) !== undefined,
    );
    if (!sections.length) return;

    const update = () => {
      const line = window.innerHeight * 0.3;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section;
      }
      const path = pathForSection(current.id);
      if (path && window.location.pathname !== path) window.history.replaceState(null, '', path);
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return null;
}

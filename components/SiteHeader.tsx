'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';
import styles from './SiteHeader.module.css';

const navItems = [
  { id: 'services', href: '/services', label: 'Services' },
  { id: 'work', href: '/work', label: 'Blueprints' },
  { id: 'process', href: '/process', label: 'Process' },
  { id: 'stack', href: '/stack', label: 'Stack' },
];

export function SiteHeader() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (!open && window.innerWidth >= 960) {
          if (y > lastY + 8 && y > 260) setHidden(true);
          else if (y < lastY - 6 || y < 80) setHidden(false);
        } else {
          setHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  useEffect(() => {
    const ids = [...navItems.map((item) => item.id), 'contact'];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.1, 0.4] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
  };

  return (
    <>
      <div className={`${styles.headerWrap} ${hidden ? styles.headerWrapHidden : ''}`}>
        <header className={`site-container ${styles.header}`} aria-label="Primary">
          <Link href="/" className={styles.brand} aria-label="AI Dev Studio home">
            <BrandMark />
            <span>
              AI DEV <span className={styles.brandSub}>STUDIO</span>
            </span>
          </Link>

          <nav className={styles.desktopNav} aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                scroll={false}
                className={`${styles.navLink} ${active === item.id ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.headerRight}>
            <SplitButton href="/contact" className={styles.cta} ariaLabel="Start a project — jump to project planner">
              Start a project
            </SplitButton>
            <button
              ref={toggleRef}
              type="button"
              className={styles.menuToggle}
              aria-label="Open navigation menu"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(true)}
            >
              <Menu size={21} aria-hidden="true" />
            </button>
          </div>
        </header>
      </div>

      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            className={styles.backdrop}
            aria-label="Close navigation menu"
            onClick={() => {
              closeMenu();
              toggleRef.current?.focus();
            }}
          />
          <div
            ref={drawerRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className={styles.drawer}
          >
            <div className={styles.drawerTop}>
              <span className={`mono-label ${styles.drawerMeta}`} style={{ margin: 0, color: '#ffd97d' }}>
                <span className="live-dot" style={{ marginRight: 10, verticalAlign: 'middle' }} />
                Navigation / AI Dev Studio
              </span>
              <button
                ref={closeRef}
                type="button"
                className={styles.drawerClose}
                aria-label="Close navigation menu"
                onClick={() => {
                  closeMenu();
                  toggleRef.current?.focus();
                }}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <nav className={styles.drawerLinks} aria-label="Mobile navigation">
              {navItems.map((item, index) => (
                <Link key={item.id} href={item.href} scroll={false} className={styles.drawerLink} onClick={closeMenu}>
                  <span>{item.label}</span>
                  <span className="mono" aria-hidden="true">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </nav>
            <SplitButton href="/contact" className={styles.drawerCta} onClick={closeMenu}>
              Start a project
            </SplitButton>
            <p className={`mono ${styles.drawerMeta}`}>REMOTE STUDIO · WORKING WORLDWIDE</p>
          </div>
        </>
      )}
    </>
  );
}

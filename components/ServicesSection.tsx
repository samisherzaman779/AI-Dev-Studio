'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { services } from '@/data/studio';
import { SplitButton } from './SplitButton';
import styles from './ServicesSection.module.css';

export const SERVICE_EVENT = 'ai-dev-studio:select-service';

export function chooseServiceForContact(id: string, label: string) {
  try {
    window.sessionStorage.setItem('ai-dev-studio:service', JSON.stringify({ id, label }));
  } catch {
    // Session storage is optional; the custom event handles the current session.
  }
  window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: { id, label } }));
}

export function ServicesSection() {
  const [openId, setOpenId] = useState(services[0].id);

  return (
    <section id="services" className={styles.section} aria-labelledby="services-heading">
      <div className="site-container">
        <div className={`mono-label ${styles.topRule}`}>
          <span>Services / Full-stack AI engineering</span>
          <span>Six practices · One senior team</span>
        </div>

        <div className={styles.layout}>
          <div className={styles.stickyCol}>
            <h2 id="services-heading" className={styles.title}>
              From prototype to production, without the handoff gaps.
            </h2>
            <p className={styles.lead}>
              Strategy, data pipelines, agent orchestration, backend engineering, and frontend interfaces come from one team that owns the whole outcome.
            </p>

            <ul className={styles.standards}>
              {['Source code in your repository', 'Evaluation & tracing built in', 'Documented for your engineers'].map((item) => (
                <li key={item}>
                  <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <SplitButton href="/planner" variant="dark">
              Build with our team
            </SplitButton>
          </div>

          <div className={styles.listWrap}>
            <div className={styles.list}>
              {services.map((service) => {
                const isOpen = openId === service.id;
                return (
                  <article key={service.id} className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}>
                    <span className={styles.wipe} aria-hidden="true" />
                    <h3>
                      <button
                        type="button"
                        id={`service-trigger-${service.id}`}
                        className={styles.trigger}
                        aria-expanded={isOpen}
                        aria-controls={`service-panel-${service.id}`}
                        onClick={() => setOpenId(isOpen ? '' : service.id)}
                      >
                        <span className={styles.triggerNum}>{service.number}</span>
                        <span>
                          <span className={styles.triggerTitle}>{service.title}</span>
                          <span className={styles.triggerTagline}>{service.tagline}</span>
                        </span>
                        <span className={styles.iconButton} aria-hidden="true">
                          <Plus size={20} strokeWidth={1.8} />
                        </span>
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={`service-panel-${service.id}`}
                        role="region"
                        aria-labelledby={`service-trigger-${service.id}`}
                        className={styles.panel}
                      >
                        <p className={styles.description}>{service.description}</p>
                        <div className={styles.detailGrid}>
                          <div>
                            <span className={styles.detailLabel}>What we deliver</span>
                            <ul className={styles.deliverables}>
                              {service.deliverables.map((item) => (
                                <li key={item}>
                                  <Check size={15} aria-hidden="true" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <span className={styles.detailLabel}>Typical stack & timing</span>
                            <p className={styles.stackLine}>{service.stack.join(' · ')}</p>
                            <p className={styles.timeline}>{service.timeline}</p>
                            <p className={styles.outcome}>{service.outcome}</p>
                            <Link
                              href="/planner"
                              scroll={false}
                              className={styles.discussLink}
                              onClick={() => chooseServiceForContact(service.id, service.shortTitle)}
                            >
                              Discuss {service.shortTitle}
                              <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, MessageSquarePlus } from 'lucide-react';
import { blueprints, type NodeTone } from '@/data/studio';
import { chooseServiceForContact } from './ServicesSection';
import styles from './BlueprintsSection.module.css';

const tones: Record<NodeTone, string> = {
  blue: 'var(--p-blue)',
  yellow: 'var(--p-yellow)',
  teal: 'var(--p-teal)',
  pink: 'var(--p-pink)',
  green: 'var(--p-mint)',
  orange: 'var(--p-orange)',
};

export function BlueprintsSection() {
  const [activeId, setActiveId] = useState(blueprints[0].id);
  const active = blueprints.find((item) => item.id === activeId) ?? blueprints[0];

  const startBlueprint = () => {
    chooseServiceForContact('', active.title);
  };

  return (
    <section id="work" className={styles.section} aria-labelledby="work-heading">
      <div className="site-container">
        <div className={`mono-label ${styles.topRule}`}>
          <span>Solution blueprints</span>
          <span>Architecture-first delivery</span>
        </div>

        <div className={styles.headerGrid}>
          <h2 id="work-heading" className={styles.title}>
            Blueprints, not slideware.
          </h2>
          <p className={styles.headerLead}>
            Every build starts from a concrete operational architecture. Explore three reference patterns we adapt to your data, tools, and risk profile.
          </p>
        </div>

        <div className={styles.layout}>
          <div className={styles.selectorCol}>
            <div className={styles.selector} role="group" aria-label="Choose a reference blueprint">
              {blueprints.map((item) => {
                const isActive = item.id === active.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.selectorItem} ${isActive ? styles.selectorItemActive : ''}`}
                    aria-pressed={isActive}
                    aria-controls="blueprint-preview"
                    onClick={() => setActiveId(item.id)}
                  >
                    <span className={styles.wash} aria-hidden="true" />
                    <span className={styles.selectorIndex}>/ {item.index}</span>
                    <span>
                      <span className={styles.selectorSector}>{item.sector}</span>
                      <span className={styles.selectorTitle}>{item.title}</span>
                      <span className={styles.selectorSub}>{item.subtitle}</span>
                    </span>
                    <span className={styles.selectorArrow} aria-hidden="true">
                      <ArrowUpRight size={26} strokeWidth={1.5} />
                    </span>
                  </button>
                );
              })}
            </div>
            <p className={styles.selectorNote}>
              Have a different workflow? These patterns are composable—we routinely combine agents, RAG, scraping, and custom APIs into one system.
            </p>
          </div>

          <div className={styles.previewCol}>
            <article
              id="blueprint-preview"
              className={styles.preview}
              style={{ '--bp-accent': active.accent } as CSSProperties}
              aria-live="polite"
            >
              <div className={styles.previewBar}>
                <span>SPEC // {active.index}-0{blueprints.indexOf(active) + 1} · REFERENCE ARCHITECTURE</span>
                <span className={styles.specPill}>MODULAR PATTERN</span>
              </div>

              <div className={styles.previewBody}>
                <span className={`mono-label ${styles.kicker}`}>{active.sector}</span>
                <h3 className={styles.previewTitle}>{active.title}</h3>
                <p className={styles.previewSubtitle}>{active.subtitle}</p>
                <p className={styles.previewSummary}>{active.summary}</p>

                <div className={styles.flowBoard}>
                  <div className={styles.flowBoardLabel}>
                    <span>PIPELINE TOPOLOGY</span>
                    <span>INPUT → VERIFIED ACTION</span>
                  </div>
                  <ol className={styles.flowList}>
                    {active.flow.map((step, index) => (
                      <li
                        key={step.label}
                        className={styles.flowNode}
                        style={{ '--tone': tones[step.tone] } as CSSProperties}
                      >
                        <div className={styles.flowDotRow}>
                          <span className={styles.flowDot} aria-hidden="true" />
                          <span className={styles.flowStepNo}>0{index + 1}</span>
                        </div>
                        <span className={styles.flowLabel}>{step.label}</span>
                        <span className={styles.flowSub}>{step.sub}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className={styles.contextGrid}>
                  <div>
                    <span className={styles.contextLabel}>THE BOTTLENECK</span>
                    <p className={styles.contextText}>{active.challenge}</p>
                  </div>
                  <div>
                    <span className={styles.contextLabel}>OUR APPROACH</span>
                    <p className={styles.contextText}>{active.solution}</p>
                  </div>
                </div>

                <div className={styles.metrics}>
                  {active.metrics.map((metric) => (
                    <div key={metric.label}>
                      <span className={styles.metricValue}>{metric.value}</span>
                      <span className={styles.metricLabel}>{metric.label}</span>
                    </div>
                  ))}
                </div>
                <p className={styles.disclaimer}>
                  Illustrative design targets, not historical client claims. Production baselines and SLAs are agreed after technical discovery.
                </p>

                <div className={styles.terminal} aria-label="Example execution trace">
                  {active.logs.map((line, index) => (
                    <div key={line}>
                      <span className={styles.terminalLineIndex} aria-hidden="true">
                        {index + 1}
                      </span>
                      {line}
                    </div>
                  ))}
                </div>

                <div className={styles.stackRow}>
                  <span className={styles.stackList}>{active.stack.join(' · ')}</span>
                  <Link href="/planner" scroll={false} className={styles.ctaLink} onClick={startBlueprint}>
                    <MessageSquarePlus size={16} aria-hidden="true" />
                    Build a version for us
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

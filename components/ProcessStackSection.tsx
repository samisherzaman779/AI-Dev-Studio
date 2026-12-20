'use client';

import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { faqs, processSteps, stackGroups } from '@/data/studio';
import styles from './ProcessStackSection.module.css';

const engagements = [
  {
    name: 'Architecture Sprint',
    desc: 'A fast, senior-led technical deep dive when scope, data, or ROI is still fuzzy.',
    meta: '1–2 WEEKS · FIXED SCOPE',
  },
  {
    name: 'Production Build',
    desc: 'A complete cross-functional squad taking one AI product or automation from spec to live users.',
    meta: '4–12 WEEKS · MILESTONE BASED',
  },
  {
    name: 'Embedded AI Pod',
    desc: 'Ongoing senior engineers working inside your team to ship and iterate on a roadmap.',
    meta: 'MONTHLY · FLEXIBLE CADENCE',
  },
];

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = processSteps[activeIndex];
  const next = processSteps[(activeIndex + 1) % processSteps.length];

  return (
    <section id="process" className={styles.section} aria-labelledby="process-heading">
      <div className="site-container">
        <div className={`mono-label ${styles.topRule}`}>
          <span>How we ship</span>
          <span>Clear milestones · Weekly visible progress</span>
        </div>

        <div className={styles.header}>
          <h2 id="process-heading" className={styles.title}>
            Small bets. Real systems. No mystery middle.
          </h2>
          <p className={styles.lead}>
            AI projects fail in vague handoffs and unmeasured demos. Our process keeps scope, quality, and production ownership visible every week.
          </p>
        </div>

        <div className={styles.stepperWrap}>
          <div className={styles.stepper} role="tablist" aria-label="Delivery phases">
            {processSteps.map((step, index) => (
              <button
                key={step.id}
                type="button"
                role="tab"
                id={`process-tab-${step.id}`}
                aria-selected={index === activeIndex}
                aria-controls={`process-panel-${step.id}`}
                className={`${styles.stepButton} ${index === activeIndex ? styles.stepButtonActive : ''}`}
                onClick={() => setActiveIndex(index)}
              >
                <span className={styles.stepPhase}>{step.phase}</span>
                <span className={styles.stepDuration}>{step.duration}</span>
              </button>
            ))}
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressBar}
              style={{ transform: `scaleX(${(activeIndex + 1) / processSteps.length})` }}
            />
          </div>
        </div>

        <div
          key={active.id}
          id={`process-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`process-tab-${active.id}`}
          className={styles.stepDetail}
        >
          <div>
            <h3 className={styles.stepTitle}>{active.title}</h3>
            <p className={styles.stepBody}>{active.body}</p>
            <button type="button" className={styles.nextBtn} onClick={() => setActiveIndex((activeIndex + 1) % processSteps.length)}>
              Next phase: {next.phase}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className={styles.artifactBox}>
            <span className={styles.artifactLabel}>Concrete outputs · {active.duration}</span>
            <ul className={styles.artifactList}>
              {active.artifacts.map((item) => (
                <li key={item}>
                  <span className={styles.artifactSquare} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className={styles.engagementMeta}>
              <Check size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 8 }} aria-hidden="true" />
              REVIEWED WITH YOUR TEAM BEFORE MOVING FORWARD
            </p>
          </div>
        </div>

        <div className={styles.engagements} aria-label="Ways to engage">
          {engagements.map((item) => (
            <div key={item.name} className={styles.engagement}>
              <h3 className={styles.engagementName}>{item.name}</h3>
              <p className={styles.engagementDesc}>{item.desc}</p>
              <span className={styles.engagementMeta}>{item.meta}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StackAndFaqSection() {
  const [groupId, setGroupId] = useState(stackGroups[0].id);
  const group = stackGroups.find((item) => item.id === groupId) ?? stackGroups[0];

  return (
    <section id="stack" className={styles.stackSection} aria-labelledby="stack-heading">
      <div className="site-container">
        <div className={`mono-label ${styles.topRule}`}>
          <span>Technology stack</span>
          <span>Best tool for the constraint</span>
        </div>

        <div className={styles.stackLayout}>
          <div className={styles.stackLeft}>
            <h2 id="stack-heading" className={styles.title}>
              Built on tools your engineers already trust.
            </h2>
            <p className={styles.stackSummary}>{group.summary}</p>
            <p className={`mono ${styles.stackFootnote}`}>
              FILTER BY LAYER — EVERY BUILD COMBINES COMPONENTS ACROSS LAYERS.
            </p>
          </div>

          <div>
            <div className={styles.filterBar} role="group" aria-label="Filter technology stack by layer">
              {stackGroups.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.filterBtn} ${item.id === groupId ? styles.filterBtnActive : ''}`}
                  aria-pressed={item.id === groupId}
                  onClick={() => setGroupId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className={styles.stackGrid} aria-live="polite">
              {group.items.map((tech, index) => (
                <div key={`${group.id}-${tech}`} className={styles.stackItem}>
                  <span>{tech}</span>
                  <span className={styles.stackIndex}>{String(index + 1).padStart(2, '0')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div id="faq" className={styles.faqBlock}>
          <div>
            <h2 className={styles.faqTitle}>Straight answers before we start.</h2>
            <p className={styles.faqIntro}>Security, reliability, ownership, and commercial models—without the sales fog.</p>
          </div>
          <div className={styles.faqList}>
            {faqs.map((item) => (
              <details key={item.q} className={styles.faqItem}>
                <summary>
                  <span>{item.q}</span>
                  <Plus className={styles.faqPlus} size={20} aria-hidden="true" />
                </summary>
                <p className={styles.faqAnswer}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

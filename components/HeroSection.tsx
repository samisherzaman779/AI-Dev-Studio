import { AgentLab } from './AgentLab';
import { SplitButton } from './SplitButton';
import styles from './HeroSection.module.css';

const capabilities = [
  'Agentic AI development',
  'AI agents',
  'Custom chatbots',
  'RAG systems',
  'Workflow automation',
  'Python development',
  'Machine learning',
  'Web scraping',
  'API integration',
];

export function HeroSection() {
  return (
    <>
      <section id="top" className={`${styles.hero} grid-rail-surface`} aria-labelledby="hero-heading">
        <div className={`site-container ${styles.grid}`}>
          <div className={styles.left}>
            <div className={`mono-label ${styles.topMeta}`}>
              <span className={styles.metaChip}>
                <span className="live-dot" aria-hidden="true" />
                AI engineering partner
              </span>
              <span className={styles.metaDivider} aria-hidden="true" />
              <span>Remote · Working worldwide</span>
            </div>

            <h1 id="hero-heading" className={styles.title}>
              AI systems
              <br />
              <span className={styles.titleMuted}>built to</span>
              <br />
              <span className={styles.titleSignal}>do the work.</span>
            </h1>

            <p className={styles.lead}>
              We design and ship production-grade <strong>AI agents, RAG systems, custom chatbots, and intelligent automation</strong>—backed by solid Python engineering and seamless API integrations.
            </p>

            <div className={styles.actions}>
              <SplitButton href="#contact" variant="primary">
                Scope your project
              </SplitButton>
              <SplitButton href="#services" variant="outline-dark">
                Explore capabilities
              </SplitButton>
            </div>

            <div className={styles.proofGrid} aria-label="Engineering commitments">
              <div className={styles.proofItem}>
                <span className={styles.proofLabel}>MODEL-AGNOSTIC</span>
                <span className={styles.proofText}>The right model for the job, never vendor lock-in.</span>
              </div>
              <div className={styles.proofItem}>
                <span className={styles.proofLabel}>EVAL-DRIVEN</span>
                <span className={styles.proofText}>Measured quality, guardrails, and human oversight.</span>
              </div>
              <div className={styles.proofItem}>
                <span className={styles.proofLabel}>PRODUCTION-FIRST</span>
                <span className={styles.proofText}>Clean code, tracing, docs, and real integrations.</span>
              </div>
            </div>
          </div>

          <div className={styles.labColumn}>
            <div className={styles.labCoordinate} aria-hidden="true">
              <span>FIG. 01 — AGENT ARCHITECTURE</span>
              <span>6 NODES / 2 BRANCHES / 1 FEEDBACK LOOP</span>
            </div>
            <AgentLab />
          </div>
        </div>
      </section>

      <div className="marquee-band" aria-label="Core services">
        <div className="marquee-track">
          {[0, 1].map((group) => (
            <div className="marquee-group" key={group} aria-hidden={group === 1 ? 'true' : undefined}>
              {capabilities.map((item) => (
                <span className="marquee-item" key={`${group}-${item}`}>
                  {item}
                  <span className="marquee-sep" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

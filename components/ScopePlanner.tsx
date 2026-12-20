'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Copy, Download, Send } from 'lucide-react';
import { STUDIO_EMAIL } from '@/data/studio';
import { SERVICE_EVENT } from './ServicesSection';
import styles from './ScopePlanner.module.css';

const workstreams = [
  { id: 'agents', label: 'AI agents & Agentic AI', fullLabel: 'Agentic AI & AI Agents' },
  { id: 'chatbots', label: 'Custom chatbots', fullLabel: 'Custom Chatbots' },
  { id: 'rag', label: 'RAG systems', fullLabel: 'RAG Systems' },
  { id: 'automation', label: 'Workflow automation', fullLabel: 'Workflow Automation' },
  { id: 'python-ml', label: 'Python & ML', fullLabel: 'Python & Machine Learning' },
  { id: 'scraping-api', label: 'Scraping & APIs', fullLabel: 'Scraping & API Integration' },
];

const stages = [
  { id: 'idea', label: 'Idea / manual process', weight: 0 },
  { id: 'prototype', label: 'Prototype or pilot exists', weight: 1 },
  { id: 'production', label: 'Existing system to upgrade', weight: 2 },
];

const dataOptions = [
  { id: 'clean', label: 'Clean and accessible', weight: 0 },
  { id: 'scattered', label: 'Scattered across tools', weight: 1 },
  { id: 'sensitive', label: 'Sensitive / regulated', weight: 2 },
];

const budgets = [
  { id: '15-30', label: '$15k–$30k', min: 15 },
  { id: '30-60', label: '$30k–$60k', min: 30 },
  { id: '60-120', label: '$60k–$120k', min: 60 },
  { id: '120+', label: '$120k+', min: 120 },
  { id: 'unsure', label: 'Not sure — advise us', min: 0 },
];

const timelines = ['As soon as possible', 'Within 1–3 months', 'This quarter', 'Flexible / exploring'];

type FieldErrors = {
  workstreams?: string;
  name?: string;
  email?: string;
  details?: string;
};

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
}

export function ScopePlanner() {
  const [selected, setSelected] = useState<string[]>(['agents', 'rag']);
  const [stage, setStage] = useState('idea');
  const [dataReady, setDataReady] = useState('scattered');
  const [budget, setBudget] = useState('30-60');
  const [timeline, setTimeline] = useState(timelines[1]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [contextNote, setContextNote] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);
  const [brief, setBrief] = useState<{ reference: string; text: string } | null>(null);
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sent, setSent] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const applyIncoming = (id: string, label: string) => {
      const exact = workstreams.find(
        (option) =>
          option.id === id ||
          option.fullLabel.toLowerCase() === label.toLowerCase() ||
          option.label.toLowerCase() === label.toLowerCase(),
      );

      let ids: string[] = exact ? [exact.id] : [];
      if (!ids.length) {
        const lower = label.toLowerCase();
        if (lower.includes('support')) ids = ['chatbots', 'rag'];
        else if (lower.includes('document')) ids = ['automation', 'python-ml'];
        else if (lower.includes('market')) ids = ['scraping-api', 'rag'];
      }

      if (ids.length) {
        setSelected((current) => Array.from(new Set([...current, ...ids])));
      }

      if (!exact) {
        setContextNote(`Project focus: ${label} · related capabilities added`);
        setDetails((current) =>
          current.includes(label)
            ? current
            : `${current.trim() ? `${current.trim()}\n\n` : ''}I'm interested in building a version of "${label}" for our team. `,
        );
      } else {
        setContextNote(`Added to your project scope: ${label}`);
      }
      setErrors((current) => ({ ...current, workstreams: undefined }));
    };

    try {
      const stored = window.sessionStorage.getItem('ai-dev-studio:service');
      if (stored) {
        const parsed = JSON.parse(stored) as { id: string; label: string };
        applyIncoming(parsed.id, parsed.label);
        window.sessionStorage.removeItem('ai-dev-studio:service');
      }
    } catch {
      // Ignore storage parsing errors.
    }

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; label: string }>).detail;
      if (detail?.label) applyIncoming(detail.id, detail.label);
    };
    window.addEventListener(SERVICE_EVENT, handler);
    return () => window.removeEventListener(SERVICE_EVENT, handler);
  }, []);

  const estimate = useMemo(() => {
    const stageWeight = stages.find((item) => item.id === stage)?.weight ?? 0;
    const dataWeight = dataOptions.find((item) => item.id === dataReady)?.weight ?? 0;
    const complexity = selected.length + stageWeight + dataWeight;
    const low = Math.max(3, Math.round(2 + selected.length * 1.05 + stageWeight * 1.4 + dataWeight * 1.2));
    const high = low + (selected.length >= 3 ? 5 : 3);

    let recommendedMin = 15;
    if (complexity > 8) recommendedMin = 60;
    else if (complexity > 5) recommendedMin = 30;

    let model = 'Production Build';
    if (complexity <= 3) model = 'Architecture Sprint → Pilot';
    else if (complexity >= 9) model = 'Phased Delivery Pod';

    const roles = new Set<string>(['AI Lead Engineer']);
    if (selected.some((id) => ['python-ml', 'automation', 'scraping-api'].includes(id))) {
      roles.add('Backend / Data Engineer');
    } else {
      roles.add('Full-stack AI Engineer');
    }
    if (selected.includes('rag') || selected.length >= 4) roles.add('RAG / Systems Engineer');

    const budgetOption = budgets.find((item) => item.id === budget) ?? budgets[1];
    const budgetFit =
      budget === 'unsure'
        ? 'We can phase scope around your highest-ROI milestone.'
        : budgetOption.min < recommendedMin
          ? `Indicative fit: a narrower pilot first would align better with ${budgetOption.label}.`
          : `Indicative fit: ${budgetOption.label} aligns with a phased delivery model.`;

    return {
      window: `${low}–${high} weeks`,
      model,
      team: Array.from(roles).join(' + '),
      budgetFit,
    };
  }, [selected, stage, dataReady, budget]);

  const toggleWorkstream = (id: string) => {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    setErrors((current) => ({ ...current, workstreams: undefined }));
  };

  const buildBriefText = (reference: string) => {
    const chosenLabels = workstreams.filter((item) => selected.includes(item.id)).map((item) => item.fullLabel);
    const stageLabel = stages.find((item) => item.id === stage)?.label ?? stage;
    const dataLabel = dataOptions.find((item) => item.id === dataReady)?.label ?? dataReady;
    const budgetLabel = budgets.find((item) => item.id === budget)?.label ?? budget;

    return [
      `PROJECT BRIEF — ${reference}`,
      'Prepared with AI Dev Studio Project Planner',
      '',
      `Contact: ${name} <${email}>`,
      company.trim() ? `Company: ${company.trim()}` : null,
      `Workstreams: ${chosenLabels.join(', ')}`,
      `Current stage: ${stageLabel}`,
      `Data readiness: ${dataLabel}`,
      `Indicative budget band: ${budgetLabel}`,
      `Target timeline: ${timeline}`,
      '',
      `Planner estimate (non-binding): ${estimate.window} to first production release · ${estimate.model}`,
      `Suggested starting team: ${estimate.team}`,
      '',
      'Project context & goals:',
      details.trim(),
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    if (selected.length === 0) nextErrors.workstreams = 'Select at least one capability for your project.';
    if (name.trim().length < 2) nextErrors.name = 'Please enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = 'Enter a valid work or personal email address.';
    if (details.trim().length < 20) nextErrors.details = 'Share a little more detail (at least 20 characters) so we can understand the workflow.';

    setErrors(nextErrors);
    setNotice('');
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      const targetMap: Record<string, string> = {
        workstreams: 'workstream-chip-0',
        name: 'planner-name',
        email: 'planner-email',
        details: 'planner-details',
      };
      window.requestAnimationFrame(() => document.getElementById(targetMap[firstKey])?.focus());
      return;
    }

    const reference = `ADS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setBrief({ reference, text: buildBriefText(reference) });
    setSent(false);
    setSendError('');
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      resultTitleRef.current?.focus({ preventScroll: true });
    }, 40);
  };

  const downloadBrief = () => {
    if (!brief) return;
    const blob = new Blob([brief.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${brief.reference.toLowerCase()}-project-brief.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Brief downloaded as a text file.');
  };

  const copyBrief = async () => {
    if (!brief) return;
    await copyText(brief.text);
    setNotice('Full project brief copied to clipboard.');
  };

  const sendBrief = async () => {
    if (!brief || sending) return;
    setSending(true);
    setSendError('');
    setSent(false);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          reference: brief.reference,
          brief: brief.text,
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not send the brief.');
      }
      setSent(true);
      setNotice('Brief sent to the studio — we aim to reply within 1–2 business days.');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading">
      <div className="site-container">
        <div className={`mono-label ${styles.topRule}`}>
          <span>Start a project</span>
          <span>Bring the bottleneck · Leave with a plan</span>
        </div>

        <div className={styles.headerGrid}>
          <h2 id="contact-heading" className={styles.title}>
            Tell us what should work without you.
          </h2>
          <p className={styles.lead}>
            Describe the workflow, customer experience, or internal bottleneck. Our scope planner turns your inputs into a clear technical brief you can download, copy, or send.
          </p>
        </div>

        <div className={styles.layout}>
          <aside className={styles.infoCol} aria-label="What happens after you reach out">
            <ol className={styles.steps}>
              <li className={styles.step}>
                <span className={styles.stepNo}>01</span>
                <div>
                  <span className={styles.stepTitle}>Technical discovery</span>
                  <p className={styles.stepText}>A direct conversation with the engineers who will build—not a sales relay. We dig into data, systems, and edge cases.</p>
                </div>
              </li>
              <li className={styles.step}>
                <span className={styles.stepNo}>02</span>
                <div>
                  <span className={styles.stepTitle}>Concrete proposal</span>
                  <p className={styles.stepText}>You receive a recommended architecture, phased milestones, timeline, team shape, and transparent commercial options.</p>
                </div>
              </li>
              <li className={styles.step}>
                <span className={styles.stepNo}>03</span>
                <div>
                  <span className={styles.stepTitle}>First value fast</span>
                  <p className={styles.stepText}>We ship a working vertical slice early so you can test with real users and real data before scaling scope.</p>
                </div>
              </li>
            </ol>

            <div className={styles.directBox}>
              <span className={styles.directLabel}>Prefer a direct email?</span>
              <a href={`mailto:${STUDIO_EMAIL}`} className={styles.emailLink}>
                {STUDIO_EMAIL}
              </a>
              <button
                type="button"
                className={styles.copyEmailBtn}
                onClick={async () => {
                  await copyText(STUDIO_EMAIL);
                  setEmailCopied(true);
                  setTimeout(() => setEmailCopied(false), 1600);
                }}
              >
                {emailCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {emailCopied ? 'Copied' : 'Copy address'}
              </button>
              <p className={styles.directNote}>We aim to respond within 1–2 business days with next steps.</p>
            </div>
          </aside>

          <div className={styles.planner}>
            <div className={styles.plannerBar}>
              <span>PROJECT_SCOPE_PLANNER // v1.0</span>
              <span className={styles.localBadge}>RUNS LOCALLY IN YOUR BROWSER</span>
            </div>

            <form className={styles.formBody} onSubmit={handleSubmit} noValidate>
              {contextNote && (
                <div className={styles.contextNote} role="status">
                  <span>{contextNote}</span>
                  <button type="button" className={styles.contextClose} aria-label="Dismiss scope note" onClick={() => setContextNote('')}>
                    ×
                  </button>
                </div>
              )}

              <fieldset className={styles.fieldset} aria-describedby={errors.workstreams ? 'workstreams-error' : undefined}>
                <legend className={styles.legend}>
                  What do you want to build?<span className={styles.required}>*</span>
                </legend>
                <span className={styles.hint}>Choose one or more capabilities — combinations are welcome.</span>
                <div className={styles.chips}>
                  {workstreams.map((item, index) => {
                    const active = selected.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        id={`workstream-chip-${index}`}
                        type="button"
                        className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                        aria-pressed={active}
                        onClick={() => toggleWorkstream(item.id)}
                      >
                        {active && <Check size={14} aria-hidden="true" />}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                {errors.workstreams && (
                  <p id="workstreams-error" className={styles.error} role="alert">
                    {errors.workstreams}
                  </p>
                )}
              </fieldset>

              <div className={`${styles.estimate} ${styles.fullSpan}`} aria-live="polite">
                <div className={styles.estimateTop}>
                  <span>LIVE SCOPE ESTIMATE</span>
                  <span>INDICATIVE · NOT A QUOTE</span>
                </div>
                <div className={styles.estimateGrid}>
                  <div>
                    <span className={styles.estLabel}>First production release</span>
                    <strong className={styles.estValue}>{estimate.window}</strong>
                  </div>
                  <div>
                    <span className={styles.estLabel}>Suggested starting team</span>
                    <strong className={`${styles.estValue} ${styles.estTeam}`}>{estimate.team}</strong>
                  </div>
                  <div>
                    <span className={styles.estLabel}>Starting engagement</span>
                    <strong className={`${styles.estValue} ${styles.estTeam}`}>{estimate.model}</strong>
                  </div>
                </div>
                <p className={styles.budgetFit}>{estimate.budgetFit}</p>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="planner-stage" className={styles.label}>
                    Current stage
                  </label>
                  <select id="planner-stage" className={styles.select} value={stage} onChange={(e) => setStage(e.target.value)}>
                    {stages.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="planner-data" className={styles.label}>
                    Data readiness
                  </label>
                  <select id="planner-data" className={styles.select} value={dataReady} onChange={(e) => setDataReady(e.target.value)}>
                    {dataOptions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="planner-budget" className={styles.label}>
                    Indicative budget
                  </label>
                  <select id="planner-budget" className={styles.select} value={budget} onChange={(e) => setBudget(e.target.value)}>
                    {budgets.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="planner-timeline" className={styles.label}>
                    Target start / timeline
                  </label>
                  <select id="planner-timeline" className={styles.select} value={timeline} onChange={(e) => setTimeline(e.target.value)}>
                    {timelines.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="planner-name" className={styles.label}>
                    Your name<span className={styles.required}>*</span>
                  </label>
                  <input
                    id="planner-name"
                    type="text"
                    autoComplete="name"
                    className={styles.input}
                    placeholder="Ada Lovelace"
                    value={name}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((current) => ({ ...current, name: undefined }));
                    }}
                  />
                  {errors.name && (
                    <p id="name-error" className={styles.error} role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="planner-email" className={styles.label}>
                    Work email<span className={styles.required}>*</span>
                  </label>
                  <input
                    id="planner-email"
                    type="email"
                    autoComplete="email"
                    className={styles.input}
                    placeholder="ada@company.com"
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((current) => ({ ...current, email: undefined }));
                    }}
                  />
                  {errors.email && (
                    <p id="email-error" className={styles.error} role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label htmlFor="planner-company" className={styles.label}>
                    Company <span style={{ color: '#989f9b', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <input
                    id="planner-company"
                    type="text"
                    autoComplete="organization"
                    className={styles.input}
                    placeholder="Analytical Engines Inc."
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label htmlFor="planner-details" className={styles.label}>
                    What workflow or problem are we solving?<span className={styles.required}>*</span>
                  </label>
                  <textarea
                    id="planner-details"
                    maxLength={2000}
                    className={styles.textarea}
                    placeholder="Tell us how it works today, which tools are involved, and what a great outcome looks like…"
                    value={details}
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={errors.details ? 'details-error' : undefined}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      setErrors((current) => ({ ...current, details: undefined }));
                    }}
                  />
                  {errors.details && (
                    <p id="details-error" className={styles.error} role="alert">
                      {errors.details}
                    </p>
                  )}
                </div>
              </div>

              <div className={styles.submitRow}>
                <button type="submit" className={styles.submitBtn}>
                  Generate project brief
                  <Send size={16} aria-hidden="true" />
                </button>
                <p className={styles.localDisclosure}>
                  Nothing is stored or sent until you press send. Review the brief, then send, copy, or download it.
                </p>
              </div>
            </form>

            {brief && (
              <div ref={resultRef} className={styles.resultPanel} style={{ margin: '0 24px 26px' }} role="region" aria-label="Generated project brief">
                <div className={styles.resultHead}>
                  <span>BRIEF READY · {brief.reference}</span>
                  <Check size={16} aria-hidden="true" />
                </div>
                <h3 ref={resultTitleRef} tabIndex={-1} className={styles.resultTitle}>
                  Your brief is packaged and ready to share.
                </h3>
                <p className={styles.resultText}>
                  Send it straight to <strong style={{ color: '#f6f6f7' }}>{STUDIO_EMAIL}</strong>, or copy/download it to share through your preferred channel.
                </p>
                <div className={styles.resultActions}>
                  <button
                    type="button"
                    className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                    onClick={sendBrief}
                    disabled={sending || sent}
                  >
                    {sent ? <Check size={16} aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                    {sending ? 'Sending…' : sent ? 'Sent to studio' : 'Send brief to studio'}
                  </button>
                  <button type="button" className={styles.actionBtn} onClick={copyBrief}>
                    <Copy size={15} aria-hidden="true" />
                    Copy brief
                  </button>
                  <button type="button" className={styles.actionBtn} onClick={downloadBrief}>
                    <Download size={15} aria-hidden="true" />
                    Download .txt
                  </button>
                </div>
                {sendError && (
                  <p className={styles.error} role="alert">
                    {sendError}
                  </p>
                )}
                {notice && (
                  <p className={styles.notice} role="status">
                    {notice}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

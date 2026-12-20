'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Copy, RotateCcw, Send } from 'lucide-react';
import { services, STUDIO_EMAIL } from '@/data/studio';
import styles from './ContactForm.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const focusOptions = [
  { id: 'unsure', label: 'Not sure yet — advise us' },
  ...services.map((service) => ({ id: service.id, label: service.shortTitle })),
];

const timelines = ['As soon as possible', 'Within 1–3 months', 'This quarter', 'Flexible / exploring'];

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

function buildBrief(reference: string, focusLabel: string, timeline: string, message: string) {
  return [
    `CONTACT MESSAGE — ${reference}`,
    '',
    `Focus area: ${focusLabel}`,
    `Target timeline: ${timeline}`,
    '',
    'Message:',
    message.trim(),
  ].join('\n');
}

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [focus, setFocus] = useState('unsure');
  const [timeline, setTimeline] = useState(timelines[1]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [sendError, setSendError] = useState('');
  const [reference, setReference] = useState('');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard is unavailable (insecure context); the address is visible anyway.
    }
  };

  const reset = () => {
    setName('');
    setEmail('');
    setCompany('');
    setFocus('unsure');
    setTimeline(timelines[1]);
    setMessage('');
    setErrors({});
    setSendError('');
    setReference('');
    setStatus('idle');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter your name (at least 2 characters).';
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address so we can reply.';
    if (message.trim().length < 20) nextErrors.message = 'Add a little more detail (at least 20 characters).';

    setErrors(nextErrors);
    setSendError('');
    if (Object.keys(nextErrors).length > 0) {
      const targetMap: Record<string, string> = {
        name: 'contact-name',
        email: 'contact-email',
        message: 'contact-message',
      };
      const firstKey = Object.keys(nextErrors)[0];
      window.requestAnimationFrame(() => document.getElementById(targetMap[firstKey])?.focus());
      return;
    }

    const nextReference = `ADS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const focusLabel = focusOptions.find((option) => option.id === focus)?.label ?? focus;
    setStatus('sending');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          reference: nextReference,
          brief: buildBrief(nextReference, focusLabel, timeline, message),
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? 'Could not send your message.');

      setReference(nextReference);
      setStatus('sent');
    } catch (error) {
      setStatus('idle');
      setSendError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardBar}>
        <span>CONTACT_TERMINAL // v1.0</span>
        <span className={styles.cardBadge}>DELIVERED VIA SMTP</span>
      </div>

      {status === 'sent' ? (
        <div className={styles.success} role="status">
          <div className={styles.successHead}>
            <span>MESSAGE_SENT · {reference}</span>
            <Check size={16} aria-hidden="true" />
          </div>
          <h3 className={styles.successTitle}>Your message is with the studio.</h3>
          <p className={styles.successText}>
            Keep the reference <strong className={styles.refText}>{reference}</strong> for your records — a confirmation
            is on its way to <strong className={styles.refText}>{email.trim()}</strong>. We reply within 1–2 business
            days, usually with questions worth answering.
          </p>
          <button type="button" className={styles.ghostBtn} onClick={reset}>
            <RotateCcw size={15} aria-hidden="true" />
            Send another message
          </button>
        </div>
      ) : (
        <form className={styles.body} onSubmit={handleSubmit} noValidate>
          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="contact-name" className={styles.label}>
                Your name<span className={styles.required}>*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                className={styles.input}
                placeholder="Ada Lovelace"
                value={name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
              />
              {errors.name && (
                <p id="contact-name-error" className={styles.error} role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-email" className={styles.label}>
                Work email<span className={styles.required}>*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                className={styles.input}
                placeholder="ada@company.com"
                value={email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({ ...current, email: undefined }));
                }}
              />
              {errors.email && (
                <p id="contact-email-error" className={styles.error} role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-company" className={styles.label}>
                Company <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="contact-company"
                type="text"
                autoComplete="organization"
                className={styles.input}
                placeholder="Analytical Engines Inc."
                value={company}
                onChange={(event) => setCompany(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-focus" className={styles.label}>
                Project focus
              </label>
              <select
                id="contact-focus"
                className={styles.select}
                value={focus}
                onChange={(event) => setFocus(event.target.value)}
              >
                {focusOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-timeline" className={styles.label}>
                Target timeline
              </label>
              <select
                id="contact-timeline"
                className={styles.select}
                value={timeline}
                onChange={(event) => setTimeline(event.target.value)}
              >
                {timelines.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-message" className={styles.label}>
                What should we look at?<span className={styles.required}>*</span>
              </label>
              <textarea
                id="contact-message"
                maxLength={2000}
                className={styles.textarea}
                placeholder="Describe the workflow, product or bottleneck — what happens today, which tools are involved, and what a great outcome looks like."
                value={message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
              />
              {errors.message && (
                <p id="contact-message-error" className={styles.error} role="alert">
                  {errors.message}
                </p>
              )}
            </div>
          </div>

          <div className={styles.submitRow}>
            <button type="submit" className={styles.submitBtn} disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
              {status === 'sending' ? null : <Send size={16} aria-hidden="true" />}
            </button>
            <p className={styles.disclosure}>
              Nothing is stored on this site. Your message is delivered straight to the studio inbox.
            </p>
          </div>

          {sendError && (
            <p className={styles.error} role="alert">
              {sendError}
            </p>
          )}
        </form>
      )}

      <div className={styles.cardFoot}>
        <span className={styles.footLabel}>Prefer a direct email?</span>
        <a href={`mailto:${STUDIO_EMAIL}`} className={styles.footEmail}>
          {STUDIO_EMAIL}
        </a>
        <button type="button" className={styles.copyBtn} onClick={copyEmail}>
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy address'}
        </button>
      </div>
    </div>
  );
}

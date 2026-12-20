import { STUDIO_EMAIL } from '@/data/studio';

/**
 * Terminal-style transactional email templates for the /api/contact route.
 * Everything is inlined and table-based so it survives Gmail, Outlook and Apple Mail
 * (no <style> blocks, no flex/grid, no external images).
 */

const FONT_SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FONT_MONO = "'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";

const INK = {
  page: '#0f0f12',
  card: '#141416',
  console: '#0b0b0d',
  line: '#2a2a31',
  text: '#f6f6f7',
  muted: '#cbc6b9',
  dim: '#989f9b',
  accent: '#ffd97d',
  live: '#aaf7b3',
};

export interface InquiryEmailInput {
  name: string;
  email: string;
  company: string;
  reference: string;
  brief: string;
  submittedAt: string;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toHtmlLines(value: string) {
  return escapeHtml(value).replace(/\r?\n/g, '<br />');
}

function firstNameOf(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function referenceChip(reference: string) {
  if (!reference) return '';
  return `<span style="display:inline-block;padding:3px 10px;border:1px solid rgba(255,217,125,0.45);border-radius:999px;font-family:${FONT_MONO};font-size:12px;letter-spacing:0.08em;color:${INK.accent};white-space:nowrap;">${escapeHtml(
    reference,
  )}</span>`;
}

function metaRow(label: string, valueHtml: string, isLast = false) {
  return `<tr>
    <td width="132" valign="top" style="padding:13px 12px 13px 0;${
      isLast ? '' : `border-bottom:1px solid ${INK.line};`
    }font-family:${FONT_MONO};font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:${INK.dim};">${escapeHtml(
      label,
    )}</td>
    <td valign="top" style="padding:13px 0;${
      isLast ? '' : `border-bottom:1px solid ${INK.line};`
    }font-family:${FONT_SANS};font-size:15px;line-height:1.5;color:${INK.text};word-break:break-word;">${valueHtml}</td>
  </tr>`;
}

function consoleBlock(fileName: string, body: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:1px solid ${INK.line};border-radius:14px;border-collapse:separate;overflow:hidden;background:${INK.console};">
    <tr>
      <td style="padding:11px 16px;background:#15151a;border-bottom:1px solid ${INK.line};">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="left" style="font-family:${FONT_MONO};font-size:11px;letter-spacing:0.1em;color:${INK.dim};">
              <span style="color:#ff6b6b;">&#9679;</span>&nbsp;<span style="color:${INK.accent};">&#9679;</span>&nbsp;<span style="color:${INK.live};">&#9679;</span>
              &nbsp;&nbsp;${escapeHtml(fileName)}
            </td>
            <td align="right" style="font-family:${FONT_MONO};font-size:11px;letter-spacing:0.1em;color:${INK.dim};">STDIN</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 20px;font-family:${FONT_MONO};font-size:13px;line-height:1.72;color:#dedcd4;word-break:break-word;">${toHtmlLines(
        body,
      )}</td>
    </tr>
  </table>`;
}

function bulletproofButton(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
    <tr>
      <td align="center" bgcolor="${INK.accent}" style="border-radius:999px;background:${INK.accent};">
        <a href="${href}" style="display:inline-block;padding:14px 26px;font-family:${FONT_SANS};font-size:15px;font-weight:600;line-height:1.2;color:#191919;text-decoration:none;border-radius:999px;">${escapeHtml(
          label,
        )} &rarr;</a>
      </td>
    </tr>
  </table>`;
}

function numberedList(items: { title: string; body: string }[]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
    ${items
      .map(
        (item, index) => `<tr>
      <td width="46" valign="top" style="padding:14px 0 14px 0;${
        index === items.length - 1 ? '' : `border-bottom:1px solid ${INK.line};`
      }font-family:${FONT_MONO};font-size:12px;color:${INK.accent};">0${index + 1}</td>
      <td valign="top" style="padding:14px 0;${
        index === items.length - 1 ? '' : `border-bottom:1px solid ${INK.line};`
      }">
        <div style="font-family:${FONT_SANS};font-size:15px;font-weight:600;color:${INK.text};padding-bottom:3px;">${escapeHtml(
          item.title,
        )}</div>
        <div style="font-family:${FONT_SANS};font-size:13px;line-height:1.6;color:${INK.muted};">${escapeHtml(
          item.body,
        )}</div>
      </td>
    </tr>`,
      )
      .join('')}
  </table>`;
}

interface ShellOptions {
  preheader: string;
  mode: string;
  title: string;
  subtitleHtml: string;
  bodyHtml: string;
  footerNote: string;
}

function renderShell({ preheader, mode, title, subtitleHtml, bodyHtml, footerNote }: ShellOptions) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="dark light" />
  <meta name="supported-color-schemes" content="dark light" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${INK.page};">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:${INK.page};font-size:1px;line-height:1px;">${escapeHtml(
    preheader,
  )}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${INK.page};">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="width:620px;max-width:620px;border:1px solid ${INK.line};border-radius:18px;border-collapse:separate;overflow:hidden;background:${INK.card};">
          <tr>
            <td style="padding:18px 26px;background:#111114;border-bottom:1px solid ${INK.line};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="font-family:${FONT_SANS};font-size:13px;font-weight:700;letter-spacing:0.16em;color:${INK.text};">AI DEV STUDIO</td>
                  <td align="right" style="font-family:${FONT_MONO};font-size:11px;letter-spacing:0.12em;color:${INK.dim};">
                    <span style="color:${INK.accent};">&#9679;</span>&nbsp;${escapeHtml(mode)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 26px 8px;">
              <h1 style="margin:0 0 10px;font-family:${FONT_SANS};font-size:27px;line-height:1.2;letter-spacing:-0.02em;color:${INK.text};">${escapeHtml(
                title,
              )}</h1>
              <div style="font-family:${FONT_SANS};font-size:14px;line-height:1.65;color:${INK.muted};">${subtitleHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 26px 26px;">${bodyHtml}</td>
          </tr>
          <tr>
            <td style="padding:18px 26px;background:#111114;border-top:1px solid ${INK.line};font-family:${FONT_SANS};font-size:12px;line-height:1.6;color:${INK.dim};">
              ${footerNote}
              <div style="padding-top:6px;font-family:${FONT_MONO};font-size:11px;letter-spacing:0.06em;color:#6f6f78;">REMOTE STUDIO &middot; WORKING WORLDWIDE</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderInquiryEmail(input: InquiryEmailInput): RenderedEmail {
  const { name, email, company, reference, brief, submittedAt } = input;
  const prettyCompany = company || 'Not provided';
  const subject = `Project inquiry${reference ? ` [${reference}]` : ''} — ${name}`;

  const text = [
    'New project inquiry from the AI Dev Studio contact flow.',
    reference ? `Reference: ${reference}` : null,
    `Name: ${name}`,
    `Email: ${email}`,
    company ? `Company: ${company}` : null,
    `Received: ${submittedAt}`,
    '',
    brief,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    `Re: Project inquiry${reference ? ` [${reference}]` : ''}`,
  )}`;

  const bodyHtml = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin-bottom:22px;border-collapse:collapse;">
      ${metaRow(
        'From',
        `<strong style="font-weight:600;">${escapeHtml(name)}</strong><br /><a href="mailto:${encodeURIComponent(
          email,
        )}" style="color:${INK.accent};text-decoration:none;">${escapeHtml(email)}</a>`,
      )}
      ${metaRow('Company', escapeHtml(prettyCompany))}
      ${metaRow('Reference', referenceChip(reference) || `<span style="color:${INK.dim};">—</span>`)}
      ${metaRow('Received', escapeHtml(submittedAt), true)}
    </table>
    ${consoleBlock('inquiry.txt', brief)}
    <div style="padding-top:24px;">
      ${bulletproofButton(replyHref, `Reply to ${firstNameOf(name)}`)}
    </div>
    <div style="padding-top:14px;font-family:${FONT_MONO};font-size:11px;letter-spacing:0.08em;color:${INK.dim};">REPLY-TO IS SET TO THE SENDER &middot; HIT REPLY AND IT LANDS IN THEIR INBOX</div>
  `;

  const html = renderShell({
    preheader: `New inquiry from ${name}${company ? ` at ${company}` : ''}${
      reference ? ` · ${reference}` : ''
    }`,
    mode: 'NEW INQUIRY',
    title: 'New project inquiry',
    subtitleHtml: `Submitted through the AI Dev Studio contact flow. Reply directly to this email and your answer reaches ${escapeHtml(
      firstNameOf(name),
    )}.`,
    bodyHtml,
    footerNote: `Delivered to the studio inbox by the AI Dev Studio contact flow &middot; <a href="mailto:${STUDIO_EMAIL}" style="color:${INK.muted};text-decoration:none;">${STUDIO_EMAIL}</a>`,
  });

  return { subject, text, html };
}

export function renderAcknowledgementEmail(input: InquiryEmailInput): RenderedEmail {
  const { name, email, company, reference, brief, submittedAt } = input;
  const subject = `We received your brief${reference ? ` — ${reference}` : ''} · AI Dev Studio`;

  const text = [
    `Hi ${firstNameOf(name)},`,
    '',
    'Thanks for reaching out to AI Dev Studio. Your message reached us and an engineer will review it — not a sales queue.',
    reference ? `Your reference: ${reference}` : null,
    `Received: ${submittedAt}`,
    '',
    'What happens next:',
    '1. Technical review — we read the brief against similar systems we have shipped.',
    '2. Concrete reply — architecture direction, phased milestones and a transparent cost shape.',
    '3. Short call — only if it is useful, with the engineers who would build it.',
    '',
    'Your message as received:',
    '-----------------------------------------',
    brief,
    '',
    `Need to add something? Just reply to this email or write to ${STUDIO_EMAIL}.`,
    '',
    'AI Dev Studio — Remote studio, working worldwide',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const bodyHtml = `
    <div style="font-family:${FONT_SANS};font-size:15px;line-height:1.68;color:${INK.muted};padding-bottom:20px;">
      Thanks for reaching out${company ? ` from <strong style="color:${INK.text};">${escapeHtml(company)}</strong>` : ''}. Your message is with the engineers who would actually build the system — not a sales queue.
      ${
        reference
          ? `<div style="padding-top:14px;">Your reference ${referenceChip(reference)}</div>`
          : ''
      }
    </div>
    <div style="font-family:${FONT_MONO};font-size:11px;letter-spacing:0.12em;color:${INK.dim};padding-bottom:4px;">WHAT HAPPENS NEXT</div>
    ${numberedList([
      { title: 'Technical review', body: 'We read your brief against systems we have shipped and flag the unknowns.' },
      { title: 'Concrete reply', body: 'Architecture direction, phased milestones and a transparent cost shape — within 1–2 business days.' },
      { title: 'Short call, only if useful', body: 'With the engineers who would build it. No pitch deck, no handover to sales.' },
    ])}
    <div style="padding:24px 0 10px;font-family:${FONT_MONO};font-size:11px;letter-spacing:0.12em;color:${INK.dim};">YOUR MESSAGE, AS RECEIVED</div>
    ${consoleBlock('your_brief.txt', brief)}
    <div style="padding-top:24px;">
      ${bulletproofButton(`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
        `Re: ${subtitleForReply(reference)}`,
      )}`, 'Add something to the brief')}
    </div>
    <div style="padding-top:14px;font-family:${FONT_SANS};font-size:13px;line-height:1.6;color:${INK.dim};">Or simply reply to this email — it goes straight to the studio inbox at ${escapeHtml(
      STUDIO_EMAIL,
    )}.</div>
  `;

  const html = renderShell({
    preheader: `Received${reference ? ` · ${reference}` : ''} — we reply within 1–2 business days.`,
    mode: 'RECEIVED',
    title: `Thanks, ${firstNameOf(name)} — your brief is in.`,
    subtitleHtml: `A copy of what you sent is below for your records. Keep this email and it stays linked to your reference.`,
    bodyHtml,
    footerNote: `You are receiving this because ${escapeHtml(
      email,
    )} was used on the AI Dev Studio contact form. Replies go to <a href="mailto:${STUDIO_EMAIL}" style="color:${INK.muted};text-decoration:none;">${STUDIO_EMAIL}</a>.`,
  });

  return { subject, text, html };
}

function subtitleForReply(reference: string) {
  return `Project inquiry${reference ? ` [${reference}]` : ''}`;
}

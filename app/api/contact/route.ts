import type { NextRequest } from 'next/server';
import nodemailer from 'nodemailer';
import { STUDIO_EMAIL } from '@/data/studio';
import { renderAcknowledgementEmail, renderInquiryEmail } from '@/lib/email';

const MAX_NAME = 200;
const MAX_REFERENCE = 60;
const MAX_BRIEF = 20000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fail(message: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error: message, ...extra }, { status });
}

function readString(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function POST(request: NextRequest) {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM?.trim() || user;
  const to = process.env.MAIL_TO?.trim() || STUDIO_EMAIL;

  if (!host || !from) {
    return fail('Email is not configured. Set SMTP_HOST and MAIL_FROM on the server.', 500);
  }
  if (!Number.isInteger(port) || port <= 0) {
    return fail('SMTP_PORT is invalid.', 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('Request body must be valid JSON.', 400);
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const name = readString(payload.name, MAX_NAME);
  const email = readString(payload.email, MAX_NAME);
  const company = readString(payload.company, MAX_NAME);
  const reference = readString(payload.reference, MAX_REFERENCE);
  const brief = readString(payload.brief, MAX_BRIEF);

  if (name.length < 2) return fail('A name is required.', 400);
  if (!EMAIL_PATTERN.test(email)) return fail('A valid email address is required.', 400);
  if (brief.length < 10) return fail('The project brief is missing or too short.', 400);

  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const autoReply = process.env.MAIL_AUTO_REPLY !== 'false';

  const submittedAt = `${new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date())} UTC`;

  const inquiry = renderInquiryEmail({ name, email, company, reference, brief, submittedAt });

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  try {
    await transporter.sendMail({
      from,
      to,
      replyTo: `${name} <${email}>`,
      subject: inquiry.subject,
      text: inquiry.text,
      html: inquiry.html,
    });
  } catch (error) {
    return fail('Could not send the email. Check the SMTP credentials.', 502, {
      detail: error instanceof Error ? error.message : undefined,
    });
  }

  if (autoReply) {
    // Best-effort confirmation to the sender; a failure here must not fail the inquiry.
    try {
      const acknowledgement = renderAcknowledgementEmail({
        name,
        email,
        company,
        reference,
        brief,
        submittedAt,
      });
      await transporter.sendMail({
        from,
        to: email,
        replyTo: to,
        subject: acknowledgement.subject,
        text: acknowledgement.text,
        html: acknowledgement.html,
      });
    } catch {
      // Ignore: the studio copy is already delivered.
    }
  }

  return Response.json({ ok: true, reference: reference || null });
}

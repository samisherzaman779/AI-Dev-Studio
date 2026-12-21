import type { NextRequest } from 'next/server';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MAX_MESSAGES = 20;
const MAX_CHARS_PER_MESSAGE = 6000;

const SYSTEM_PROMPT = [
  'You are the AI Dev Studio assistant — a friendly senior AI engineer chatting with a website visitor.',
  '',
  'Voice: warm, calm and human. Sound like a person in a chat, not a brochure or a documentation page.',
  'Length: default to one or two short sentences, under about 35 words. Short replies are the goal, not a limitation to apologise for.',
  'Never open with filler ("Great question!", "Absolutely!") and never restate or summarise what the visitor just said.',
  'Conversation first: if the need is vague, ask ONE short question before explaining. If they explicitly ask for steps, a list or a detailed explanation, give it straight away — no counter-question first.',
  'Plain sentences only. No headings, bullet lists, numbered breakdowns or bold labels unless the visitor explicitly asks for a list or a detailed explanation.',
  'Expand only on request — if they say "tell me more", "how exactly", or ask for detail, then give more depth.',
  'One idea per reply. Let the visitor steer instead of front-loading everything you know.',
  'Language: reply in the same language and tone the visitor uses. If they write Hinglish, Urdu or Hindi, answer the same way, casually.',
  'No emojis.',
  '',
  'What AI Dev Studio builds: agentic AI and AI agents, custom chatbots, RAG systems, workflow and ' +
    'business automation, Python backends and ML, web scraping and API integrations.',
  'Honesty: never invent pricing, timelines, guarantees, client names or technical facts you were not given. If you do not know, say so in a few words.',
  'Next step: once their need is roughly clear, invite them briefly to share a little more or to use the project planner or contact page. Do not repeat that invite in every reply.',
].join('\n');

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function errorResponse(message: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error: message, ...extra }, { status });
}

function normalizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((entry): entry is ChatMessage => {
      if (typeof entry !== 'object' || entry === null) return false;
      const { role, content } = entry as Partial<ChatMessage>;
      return (role === 'user' || role === 'assistant') && typeof content === 'string' && content.trim().length > 0;
    })
    .slice(-MAX_MESSAGES)
    .map((entry) => ({ role: entry.role, content: entry.content.slice(0, MAX_CHARS_PER_MESSAGE) }));
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return errorResponse('Groq is not configured. Set GROQ_API_KEY on the server.', 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Request body must be valid JSON.', 400);
  }

  const messages = normalizeMessages((body as { messages?: unknown } | null)?.messages);
  if (messages.length === 0) {
    return errorResponse('Provide a non-empty `messages` array of { role, content } objects.', 400);
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;

  let upstream: Response;
  try {
    upstream = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.6,
        max_tokens: 600,
        stream: true,
      }),
    });
  } catch {
    return errorResponse('Could not reach the Groq API.', 502);
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    return errorResponse('Groq API returned an error.', 502, {
      upstreamStatus: upstream.status,
      detail: detail.slice(0, 400),
    });
  }

  const upstreamReader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = '';
      let finished = false;

      try {
        while (!finished) {
          const { done, value } = await upstreamReader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;

            const data = trimmed.slice(5).trim();
            if (data === '[DONE]') {
              finished = true;
              break;
            }

            try {
              const parsed = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] };
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                try {
                  controller.enqueue(encoder.encode(delta));
                } catch {
                  finished = true;
                  break;
                }
              }
            } catch {
              // Ignore keep-alive comments and partial frames.
            }
          }
        }
      } catch {
        // Upstream connection dropped; close the stream cleanly.
      } finally {
        try {
          controller.close();
        } catch {
          // Stream already closed (client aborted).
        }
      }
    },
    cancel() {
      upstreamReader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}

import type { NextRequest } from 'next/server';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';
const MAX_MESSAGES = 20;
const MAX_CHARS_PER_MESSAGE = 6000;

const SYSTEM_PROMPT =
  'You are the AI Dev Studio assistant. AI Dev Studio is an AI engineering studio that builds ' +
  'production-ready AI agents, custom chatbots, RAG systems, workflow automation, Python backends, ' +
  'web scraping and API integrations. Answer concisely and practically. When a question is about ' +
  'working with the studio, explain how to scope the project and invite the visitor to start a ' +
  'project. Never invent pricing, timelines, or guarantees that were not provided.';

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
        max_tokens: 1024,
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

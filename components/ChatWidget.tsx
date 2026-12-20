'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { ArrowUp, Bot, MessageSquare, RotateCcw, X } from 'lucide-react';
import styles from './ChatWidget.module.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

type Status = 'idle' | 'streaming' | 'error';

const GREETING: Message = {
  id: 'greeting',
  role: 'assistant',
  content:
    "Hi — I'm the AI Dev Studio assistant, running on Groq. Ask about agentic AI, RAG, custom chatbots or automation, and I'll help you scope it.",
};

const STARTERS = [
  'What kind of AI systems do you build?',
  'How would you scope a RAG chatbot over our docs?',
  'Which back-office workflows can you automate?',
];

let counter = 0;
const nextId = () => {
  counter += 1;
  return `msg-${Date.now()}-${counter}`;
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([GREETING]);
    setError(null);
    setStatus('idle');
    setInput('');
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || status === 'streaming') return;

      const userMessage: Message = { id: nextId(), role: 'user', content: text };
      const payload = [...messages.filter((m) => m.id !== 'greeting'), userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const assistantId = nextId();

      setInput('');
      setError(null);
      setStatus('streaming');
      setMessages((prev) => [...prev, userMessage, { id: assistantId, role: 'assistant', content: '' }]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: payload }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? 'The assistant is unavailable right now.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m)),
          );
        }

        if (!accumulated.trim()) {
          throw new Error('The assistant returned an empty response. Please try again.');
        }
        setStatus('idle');
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
        setStatus('error');
        setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.content.trim())));
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [messages, status],
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void send(input);
    }
  };

  const streaming = status === 'streaming';
  const lastMessage = messages[messages.length - 1];
  const showTyping = streaming && lastMessage?.role === 'assistant' && !lastMessage.content.trim();
  const showStarters = messages.length === 1;

  return (
    <div className={styles.root}>
      {open && (
        <section className={styles.panel} role="dialog" aria-label="AI Dev Studio assistant">
          <header className={styles.header}>
            <div className={styles.headerIdentity}>
              <span className={styles.agentIcon} aria-hidden="true">
                <Bot size={18} />
              </span>
              <div>
                <p className={styles.title}>Studio assistant</p>
                <p className={styles.subtitle}>Powered by AI Dev Studio</p>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={reset}
                aria-label="Start a new chat"
              >
                <RotateCcw size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => {
                  setOpen(false);
                  toggleRef.current?.focus();
                }}
                aria-label="Close assistant"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className={styles.messages} ref={listRef} aria-live="polite" aria-busy={streaming}>
            {messages.map((message) =>
              message.content.trim() ? (
                <div
                  key={message.id}
                  className={`${styles.row} ${message.role === 'user' ? styles.rowUser : styles.rowAssistant}`}
                >
                  <p className={styles.bubble}>{message.content}</p>
                </div>
              ) : null,
            )}

            {showTyping && (
              <div className={`${styles.row} ${styles.rowAssistant}`}>
                <p className={`${styles.bubble} ${styles.typing}`} aria-label="Assistant is typing">
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                </p>
              </div>
            )}

            {showStarters && (
              <div className={styles.starters}>
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    className={styles.starterBtn}
                    onClick={() => void send(starter)}
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <form className={styles.composer} onSubmit={onSubmit}>
            <textarea
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Ask about AI agents, RAG, chatbots…"
              rows={1}
              aria-label="Message"
            />
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={streaming || !input.trim()}
              aria-label="Send message"
            >
              <ArrowUp size={19} aria-hidden="true" />
            </button>
          </form>
          <p className={styles.disclaimer}>Prototype answers may be inaccurate — do not share secrets.</p>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        className={`${styles.launcher} ${open ? styles.launcherOpen : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Close assistant' : 'Chat with the studio assistant'}
      >
        {open ? <X size={24} aria-hidden="true" /> : <MessageSquare size={24} aria-hidden="true" />}
      </button>
    </div>
  );
}

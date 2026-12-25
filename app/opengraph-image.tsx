import { ImageResponse } from 'next/og';
import { SITE_OG_ALT } from '@/lib/seo';

export const alt = SITE_OG_ALT;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const pills = ['AI Agents', 'RAG Systems', 'Custom Chatbots', 'Automation', 'Python & APIs'];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#191919',
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          padding: '64px 72px',
          color: '#f6f6f7',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="52" height="52" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="16" fill="#23232a" stroke="#41414e" strokeWidth="2" />
              <path
                d="M19 18H12v28h7M45 18h7v28h-7"
                fill="none"
                stroke="#f6f6f7"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="25" cy="32" r="4" fill="#ffd97d" />
              <circle cx="39" cy="23" r="3.5" fill="#aaf7b3" />
              <circle cx="39" cy="41" r="3.5" fill="#8ab2d1" />
              <path d="M29 31l6-6M29 33l6 6" stroke="#cbc6b9" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, letterSpacing: '0.08em' }}>
              <span>AI DEV</span>
              <span style={{ color: '#a5a5ad', marginLeft: 8 }}>STUDIO</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 18px',
              borderRadius: 999,
              border: '1px solid #393944',
              backgroundColor: 'rgba(30, 30, 36, 0.85)',
              fontSize: 16,
              letterSpacing: '0.08em',
              color: '#aaf7b3',
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#aaf7b3',
              }}
            />
            <span>REMOTE · WORLDWIDE</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 78,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: '-0.04em',
            }}
          >
            <span>AI systems built</span>
            <span style={{ color: '#ffd97d' }}>to do the work.</span>
          </div>

          <div
            style={{
              fontSize: 26,
              color: '#cbc6b9',
              lineHeight: 1.4,
              maxWidth: 920,
            }}
          >
            Production-ready agentic AI, RAG pipelines, custom chatbots, workflow automation, and Python backends.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingTop: 28,
            borderTop: '1px solid #32323c',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {pills.map((pill) => (
              <div
                key={pill}
                style={{
                  display: 'flex',
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #393944',
                  backgroundColor: '#222229',
                  color: '#e5e5ea',
                  fontSize: 16,
                  fontWeight: 500,
                }}
              >
                {pill}
              </div>
            ))}
          </div>

          <div style={{ fontSize: 17, color: '#8ab2d1', fontWeight: 600 }}>
            ai-dev-studio-roan.vercel.app
          </div>
        </div>
      </div>
    ),
    size,
  );
}

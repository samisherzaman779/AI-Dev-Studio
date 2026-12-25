import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#191919',
          borderRadius: 36,
        }}
      >
        <svg width="136" height="136" viewBox="0 0 64 64">
          <path
            d="M19 18H12v28h7M45 18h7v28h-7"
            fill="none"
            stroke="#f6f6f7"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="32" r="4.4" fill="#ffd97d" />
          <circle cx="39" cy="23" r="3.8" fill="#aaf7b3" />
          <circle cx="39" cy="41" r="3.8" fill="#8ab2d1" />
          <path d="M29 31l6-6M29 33l6 6" stroke="#cbc6b9" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}

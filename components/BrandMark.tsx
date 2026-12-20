export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="brand-mark-svg"
    >
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#1e1e24" stroke="#41414e" />
      <path d="M13 11H9v18h4M27 11h4v18h-4" stroke="#f6f6f7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="20" r="2.7" fill="#ffd97d" />
      <circle cx="24" cy="14.5" r="2.4" fill="#aaf7b3" />
      <circle cx="24" cy="25.5" r="2.4" fill="#8ab2d1" />
      <path d="M18.3 19l3.4-3.2M18.3 21l3.4 3.2" stroke="#cbc6b9" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

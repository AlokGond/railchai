export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.4" />
      <circle
        cx="24"
        cy="24"
        r="18.5"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1.5 3.5"
        opacity="0.7"
      />
      <path
        d="M18.5 13c0 3-3 3-3 6s3 3 3 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M25 10.5c0 3-3 3-3 6s3 3 3 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M15.5 25h17l-2 9.6a2.5 2.5 0 0 1-2.5 2H20a2.5 2.5 0 0 1-2.5-2l-2-9.6Z"
        fill="currentColor"
      />
      <path d="M31.5 27h2.2a3.3 3.3 0 1 1 0 6.6h-1.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

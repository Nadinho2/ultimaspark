export function Logo({ id = "logo" }: { id?: string }) {
  const gradientId = `${id}-bolt`;
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f766e] to-[#047857] p-0.5">
        <span className="flex h-full w-full items-center justify-center rounded-[7px] bg-bg">
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
              d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
              fill={`url(#${gradientId})`}
              stroke={`url(#${gradientId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id={gradientId} x1="4" y1="2" x2="21" y2="22">
                <stop stopColor="#0f766e" />
                <stop offset="1" stopColor="#047857" />
              </linearGradient>
            </defs>
          </svg>
        </span>
      </span>
      <span className="text-base font-bold tracking-tight text-text-primary">
        Ultima
        <span className="text-spark-ink">Spark</span>
        <span className="ml-1 text-sm font-medium text-text-secondary">Academy</span>
      </span>
    </span>
  );
}

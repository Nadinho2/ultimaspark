export function Logo({ id = "logo", onDark = false }: { id?: string; onDark?: boolean }) {
  const gradientId = `${id}-bolt`;
  return (
    <span className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#007755] to-[#034535] p-0.5">
        <span className={`flex h-full w-full items-center justify-center rounded-[7px] ${onDark ? "bg-[#111111]" : "bg-white"}`}>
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
                <stop stopColor="#007755" />
                <stop offset="1" stopColor="#034535" />
              </linearGradient>
            </defs>
          </svg>
        </span>
      </span>
      <span className={`text-base font-bold tracking-tight ${onDark ? "text-white" : "text-[#1c1c1b]"}`}>
        Ultima
        <span className="text-[#007755]">Spark</span>
        <span className={`ml-1 text-sm font-medium ${onDark ? "text-white/70" : "text-[#555]"}`}>Academy</span>
      </span>
    </span>
  );
}

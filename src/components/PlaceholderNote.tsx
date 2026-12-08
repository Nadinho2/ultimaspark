export function PlaceholderNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2.5 text-sm leading-relaxed text-[#134e4a] dark:border-[#5eead4] dark:bg-[#042f2e] dark:text-[#ccfbf1]">
      <p>
        <span className="font-semibold">Placeholder for Nadinho. </span>
        {children}
      </p>
    </div>
  );
}

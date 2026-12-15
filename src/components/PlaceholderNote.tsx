export function PlaceholderNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[#e2e0db] bg-[#f1f2f8] px-3 py-2.5 text-sm leading-relaxed text-[#555]">
      <p>{children}</p>
    </div>
  );
}

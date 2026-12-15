export const metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <section className="text-[#1c1c1b]">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#007755]">Account</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#1c1c1b]">
        Settings
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-text-secondary sm:text-base">
        Settings pages are coming soon. For now, manage your account and profile
        through the user menu in the header.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e2e0db] bg-[#ffffff] p-5">
          <p className="text-sm font-semibold text-text-primary">Notifications</p>
          <p className="mt-2 text-sm text-text-secondary">
            Choose which progress updates you receive by email.
          </p>
          <p className="mt-3 text-xs text-text-secondary">
            (Placeholder – wire up preferences later.)
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2e0db] bg-[#ffffff] p-5">
          <p className="text-sm font-semibold text-text-primary">Privacy</p>
          <p className="mt-2 text-sm text-text-secondary">
            Control what appears on your certificate verification page.
          </p>
          <p className="mt-3 text-xs text-text-secondary">
            (Placeholder – coming soon.)
          </p>
        </div>
      </div>
    </section>
  );
}


export const metadata = {
  title: "Profile",
};

export default function UserProfilePage() {
  return (
    <section className="text-[#1c1c1b]">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#007755]">Account</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#1c1c1b]">
        Profile
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-text-secondary sm:text-base">
        Your profile is managed through Clerk. Use the user menu in the header to
        update your name, email, and security settings.
      </p>

      <div className="mt-6 rounded-2xl border border-[#e2e0db] bg-[#ffffff] p-5">
        <p className="text-sm font-semibold text-text-primary">
          Tip: keep your name consistent
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          Certificates use your profile name. Set it once and keep it consistent for
          verification.
        </p>
      </div>
    </section>
  );
}


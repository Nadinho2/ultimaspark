const APPS = [
  { name: "ChatGPT", mark: "GPT", color: "#10a37f", href: "/#self-taught", path: "Self-taught" },
  { name: "Claude", mark: "C", color: "#d97757", href: "/#self-taught", path: "Self-taught" },
  { name: "YouTube", mark: "▶", color: "#ff0033", href: "/#self-taught", path: "Self-taught" },
  { name: "GitHub", mark: "GH", color: "#24292f", href: "/#self-taught", path: "Self-taught" },
  { name: "n8n", mark: "n8n", color: "#ea4b71", href: "/#live-class", path: "Live class" },
  { name: "Lovable", mark: "Lv", color: "#ff4d8d", href: "/#live-class", path: "Live class" },
  { name: "AI agents", mark: "Ag", color: "#007755", href: "/#private", path: "Private 1-1" },
  { name: "AI music", mark: "♪", color: "#5b4bff", href: "/#private", path: "Private 1-1" },
  { name: "UGC", mark: "UGC", color: "#0f766e", href: "/#private", path: "Private 1-1" },
] as const;

export function HeroOrbit() {
  return (
    <div className="hero-orbit mx-auto mt-6 max-w-6xl px-4">
      <p className="mb-2 text-center text-sm text-[#555]">
        These are the apps in the courses. Choose one to open that way of learning. Nothing is purchased here.
      </p>
      <div className="hero-orbit-stage">
        <div className="hero-orbit-spin">
          {APPS.map((app, index) => (
            <a
              key={app.name}
              href={app.href}
              className="hero-orbit-item"
              style={{ ["--a" as string]: `${(360 / APPS.length) * index}deg` }}
              aria-label={`${app.name}, opens ${app.path}`}
            >
              <span className="hero-orbit-face">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-extrabold text-white" style={{ background: app.color }}>
                  {app.mark}
                </span>
                <span className="mt-2 text-sm font-bold text-[#1c1c1b]">{app.name}</span>
                <span className="text-[11px] font-semibold text-[#007755]">{app.path}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

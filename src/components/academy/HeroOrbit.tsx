"use client";

import { useRef, type MouseEvent } from "react";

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

function tilt(event: MouseEvent<HTMLElement>, base: string) {
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  el.style.transform = `${base} perspective(900px) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg) translateY(-8px)`;
}

function resetTilt(event: MouseEvent<HTMLElement>, base: string) {
  event.currentTarget.style.transform = base;
}

export function HeroOrbit() {
  const scene = useRef<HTMLDivElement>(null);
  const left = "rotate(-2deg)";
  const center = "none";
  const right = "rotate(2deg)";

  return (
    <div ref={scene} className="hero-scene relative mx-auto mt-8 h-[460px] max-w-6xl px-4 md:mt-12 md:h-[420px] md:px-8">
      <article
        className="hero-card absolute left-4 top-24 w-[46%] rounded-xl border border-[#e2e0db] bg-white p-4 text-left shadow-[0_18px_40px_rgba(3,69,53,0.12)] md:left-8 md:top-16 md:w-[34%]"
        style={{ transform: left }}
        onMouseMove={(event) => tilt(event, left)}
        onMouseLeave={(event) => resetTilt(event, left)}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Your learning</p>
        <p className="mt-3 text-sm font-semibold">One dashboard</p>
        <div className="mt-3 h-2 w-40 max-w-full overflow-hidden rounded-full bg-[#e2e0db]">
          <div className="h-full w-2/3 rounded-full bg-[#007755]" />
        </div>
        <p className="mt-2 text-xs text-[#555]">Lessons, notes, and quizzes</p>
      </article>

      <article
        className="hero-card absolute right-4 top-24 w-[46%] rounded-xl border border-[#e2e0db] bg-white p-4 text-right shadow-[0_18px_40px_rgba(3,69,53,0.12)] md:right-8 md:top-16 md:w-[34%]"
        style={{ transform: right }}
        onMouseMove={(event) => tilt(event, right)}
        onMouseLeave={(event) => resetTilt(event, right)}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">How you learn</p>
        <ul className="mt-3 space-y-2 text-sm font-semibold text-[#1c1c1b]">
          <li>Self-taught</li>
          <li>Live class</li>
          <li>Private 1-1</li>
        </ul>
      </article>

      <article
        className="hero-card absolute left-1/2 top-6 z-10 w-[70%] -translate-x-1/2 rounded-xl border border-[#e2e0db] bg-white p-5 text-left shadow-[0_28px_60px_rgba(3,69,53,0.2)] md:top-0 md:w-[40%]"
        style={{ transform: `translateX(-50%) ${center === "none" ? "" : center}`.trim() }}
        onMouseMove={(event) => tilt(event, "translateX(-50%)")}
        onMouseLeave={(event) => resetTilt(event, "translateX(-50%)")}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">The academy</p>
        <p className="mt-2 text-lg font-bold leading-snug">AI, Automation, and Coding</p>
        <p className="mt-3 text-sm text-[#555]">Courses with a coach. A live class, private sessions, or study on your own.</p>
      </article>

      <div className="hero-orbit-stage hero-orbit-stage--over">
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
                <span className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-extrabold text-white" style={{ background: app.color }}>
                  {app.mark}
                </span>
                <span className="mt-1 text-[11px] font-bold leading-tight text-[#1c1c1b]">{app.name}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

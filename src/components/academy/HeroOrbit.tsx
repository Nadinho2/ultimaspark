"use client";

import type { MouseEvent } from "react";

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

function tilt(event: MouseEvent<HTMLElement>) {
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  const base = el.dataset.base ?? "";
  el.style.transform = `${base} rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-10px)`;
}

function resetTilt(event: MouseEvent<HTMLElement>) {
  event.currentTarget.style.transform = "";
}

export function HeroOrbit() {
  return (
    <div className="hero-scene relative mx-auto mt-8 max-w-5xl px-4 md:mt-10">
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
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-extrabold text-white"
                  style={{ background: app.color }}
                >
                  {app.mark}
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#1c1c1b]">{app.name}</span>
              </span>
            </a>
          ))}
        </div>
      </div>

      <div className="hero-card-row">
        <article
          className="hero-card hero-card--left"
          data-base="perspective(900px) rotateY(14deg)"
          onMouseMove={tilt}
          onMouseLeave={resetTilt}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Your learning</p>
          <p className="mt-3 text-sm font-semibold">One dashboard</p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e2e0db]">
            <div className="h-full w-2/3 rounded-full bg-[#007755]" />
          </div>
          <p className="mt-2 text-xs text-[#555]">Lessons, notes, and quizzes</p>
        </article>

        <article
          className="hero-card hero-card--center"
          data-base="perspective(900px) translateY(-18px)"
          onMouseMove={tilt}
          onMouseLeave={resetTilt}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">The academy</p>
          <p className="mt-2 text-lg font-bold leading-snug">AI, Automation, and Coding</p>
          <p className="mt-3 text-sm leading-6 text-[#555]">Courses with a coach. A live class, private sessions, or study on your own.</p>
        </article>

        <article
          className="hero-card hero-card--right"
          data-base="perspective(900px) rotateY(-14deg)"
          onMouseMove={tilt}
          onMouseLeave={resetTilt}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">How you learn</p>
          <ul className="mt-3 space-y-2 text-sm font-semibold text-[#1c1c1b]">
            <li>Self-taught</li>
            <li>Live class</li>
            <li>Private 1-1</li>
          </ul>
        </article>
      </div>
    </div>
  );
}

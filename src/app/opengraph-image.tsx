import { ImageResponse } from "next/og";

export const alt = "UltimaSpark Academy — learn to build websites and apps with AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f8fafc",
          padding: "64px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#0f766e" }}>
          UltimaSpark Academy
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              color: "#111827",
              lineHeight: 1.05,
              letterSpacing: -1,
              maxWidth: 980,
            }}
          >
            Learn to build websites and apps with AI
          </div>
          <div style={{ marginTop: 20, fontSize: 28, color: "#4b5563" }}>
            Beginner vibe coding in Nigeria. No coding background needed.
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div
            style={{
              display: "flex",
              background: "#047857",
              color: "white",
              borderRadius: 999,
              padding: "14px 22px",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            Group NGN 50,000
          </div>
          <div
            style={{
              display: "flex",
              background: "white",
              color: "#111827",
              borderRadius: 999,
              padding: "14px 22px",
              fontSize: 26,
              fontWeight: 700,
              border: "2px solid #d1d5db",
            }}
          >
            One-on-one NGN 350,000
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

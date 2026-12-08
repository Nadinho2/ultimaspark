import { ImageResponse } from "next/og";

export const alt = "UltimaSpark Academy — practical tech and AI skills with live coaches";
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
            Practical tech and AI skills with live coaches
          </div>
          <div style={{ marginTop: 20, fontSize: 28, color: "#4b5563" }}>
            Courses for learners in Nigeria. Join on WhatsApp.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: "#047857" }}>
          ultimaspark.com
        </div>
      </div>
    ),
    { ...size },
  );
}

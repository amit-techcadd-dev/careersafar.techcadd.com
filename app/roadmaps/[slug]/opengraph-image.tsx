import { ImageResponse } from "next/og";
import { getAll, getBySlug } from "@/lib/roadmaps";

export const alt = "Career roadmap";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAll().map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const r = getBySlug((await params).slug);
  const title = r?.title ?? "Career Roadmaps";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f8f7f4",
          color: "#1b1a1f",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, fontWeight: 700 }}>
          Tech<span style={{ color: "#4f46e5" }}>Cadd</span>
          <span style={{ marginLeft: 16, color: "#6a6670", fontWeight: 400 }}>Career Roadmaps</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, color: "#4f46e5", letterSpacing: 4, textTransform: "uppercase" }}>
            {`Technology · ${r?.type === "degree" ? "Degree" : "Career"}`}
          </div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 12 }}>{`${title} Roadmap`}</div>
        </div>
        {r ? (
          <div style={{ display: "flex", gap: 24, fontSize: 34 }}>
            <div style={{ display: "flex", padding: "14px 28px", borderRadius: 18, background: "#fff", border: "2px solid #e8e6e1", fontWeight: 700 }}>
              {/* The bundled OG font has no ₹ glyph, so the salary reads "INR". */}
              {r.avgSalary.replace("₹", "INR ")}
            </div>
            <div style={{ display: "flex", padding: "14px 28px", borderRadius: 18, background: "#e5f4ea", color: "#1f7a44", fontWeight: 700 }}>
              {r.demand.label} Demand
            </div>
          </div>
        ) : (
          <div />
        )}
      </div>
    ),
    size,
  );
}

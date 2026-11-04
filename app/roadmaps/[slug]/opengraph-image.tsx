import { readFile } from "node:fs/promises";
import { join } from "node:path";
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
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo-navy.png"))).toString("base64")}`;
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
          background: "#f8fafc",
          color: "#0b1a4d",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 32 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
          <img src={logo} alt="TechCadd" width={194} height={45} />
          <span style={{ marginLeft: 20, color: "#48557a" }}>Career Roadmaps</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, color: "#1c53d1", letterSpacing: 4, textTransform: "uppercase" }}>
            {`Technology · ${r?.type === "degree" ? "Degree" : "Career"}`}
          </div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 12 }}>{`${title} Roadmap`}</div>
        </div>
        {r ? (
          <div style={{ display: "flex", gap: 24, fontSize: 34 }}>
            <div style={{ display: "flex", padding: "14px 28px", borderRadius: 18, background: "#fff", border: "2px solid #e2e8f0", fontWeight: 700 }}>
              {/* The bundled OG font has no ₹ glyph, so the salary reads "INR". */}
              {r.avgSalary.replace("₹", "INR ")}
            </div>
            <div style={{ display: "flex", padding: "14px 28px", borderRadius: 18, background: "#e3f5e9", color: "#15803d", fontWeight: 700 }}>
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

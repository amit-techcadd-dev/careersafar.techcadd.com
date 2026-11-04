/**
 * The TechCadd wordmark, drawn as a CSS mask so its colour can change: by default
 * it follows the theme through the --logo token, and `tone="white"` is for navy surfaces.
 */
export function Logo({ height = 26, tone = "theme" }: { height?: number; tone?: "theme" | "white" }) {
  return (
    <span
      role="img"
      aria-label="TechCadd"
      className={`block ${tone === "white" ? "bg-white" : "bg-[var(--logo)]"}`}
      style={{
        height,
        aspectRatio: "385 / 89",
        mask: "url(/logo-mask.png) center / contain no-repeat",
        WebkitMask: "url(/logo-mask.png) center / contain no-repeat",
      }}
    />
  );
}

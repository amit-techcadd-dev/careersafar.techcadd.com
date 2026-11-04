/**
 * The TechCadd wordmark, drawn as a CSS mask so its colour follows the theme
 * (brand navy in light mode, near-white in dark mode) via the --logo token.
 */
export function Logo({ height = 26 }: { height?: number }) {
  return (
    <span
      role="img"
      aria-label="TechCadd"
      className="block bg-[var(--logo)]"
      style={{
        height,
        aspectRatio: "385 / 89",
        mask: "url(/logo-mask.png) center / contain no-repeat",
        WebkitMask: "url(/logo-mask.png) center / contain no-repeat",
      }}
    />
  );
}

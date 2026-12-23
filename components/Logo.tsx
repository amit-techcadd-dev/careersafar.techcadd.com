/**
 * The TechCadd wordmark (Christmas edition). The art is in colour, so it can't be
 * a CSS mask any more: the file comes from the --logo-img token, which follows the
 * theme (navy letters on light, white letters on dark), and `tone="white"` is for
 * navy surfaces. The old mask (/logo-mask.png) is kept in public/ to switch back.
 *
 * `height` is the height the old wordmark had; the box keeps that width, so the
 * new art (with the hat above the letters) stands a little taller.
 */
const OLD_RATIO = 385 / 89;

export function Logo({ height = 26, tone = "theme" }: { height?: number; tone?: "theme" | "white" }) {
  return (
    <span
      role="img"
      aria-label="TechCadd"
      className="block bg-contain bg-center bg-no-repeat"
      style={{
        width: Math.round(height * OLD_RATIO),
        aspectRatio: "1200 / 309",
        backgroundImage:
          tone === "white" ? "url(/images/logo/techcadd-logo-light.webp)" : "var(--logo-img)",
      }}
    />
  );
}

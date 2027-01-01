/**
 * Responsive Retina 800w Thumbnail Helper
 * ---------------------------------------
 * Maps large event & gallery originals (>= 1000px wide) to their crisp Lanczos 800w
 * companion WebPs under `/photos/thumbs/...` via standard HTML `srcSet`/`sizes`.
 * Full-resolution originals remain 100% untouched for Lightboxes and Modal Heroes.
 */

const PHOTO_ORIGINAL_WIDTHS: Record<string, number> = {
  "/photos/atlas-1.webp": 1120,
  "/photos/drive/first-meeting-01.webp": 1120,
  "/photos/drive/first-meeting-02.webp": 1120,
  "/photos/drive/first-meeting-03.webp": 1120,
  "/photos/drive/first-meeting-04.webp": 1120,
  "/photos/drive/kadlekayi-parishe-01.webp": 1120,
  "/photos/drive/kadlekayi-parishe-04.webp": 1120,
  "/photos/drive/kadlekayi-parishe-05.webp": 1120,
  "/photos/drive/kadlekayi-parishe-06.webp": 1120,
  "/photos/drive/kadlekayi-parishe-07.webp": 1120,
  "/photos/drive/kadlekayi-parishe-08.webp": 1120,
  "/photos/drive/kadlekayi-parishe-09.webp": 1120,
  "/photos/drive/kadlekayi-parishe-10.webp": 1120,
  "/photos/drive/kadlekayi-parishe-11.webp": 1120,
  "/photos/drive/kadlekayi-parishe-12.webp": 1120,
  "/photos/drive/nexus-01.webp": 1120,
  "/photos/drive/nexus-02.webp": 1120,
  "/photos/drive/nexus-03.webp": 1120,
  "/photos/drive/nexus-04.webp": 1120,
  "/photos/drive/nexus-05.webp": 1120,
  "/photos/drive/nexus-06.webp": 1120,
  "/photos/drive/nexus-07.webp": 1120,
  "/photos/drive/rnsmun-01.webp": 1120,
  "/photos/drive/rnsmun-02.webp": 1120,
  "/photos/drive/rnsmun-03.webp": 1120,
  "/photos/drive/rnsmun-04.webp": 1120,
  "/photos/drive/rnsmun-05.webp": 1120,
  "/photos/drive/rnsmun-06.webp": 1120,
  "/photos/drive/rnsmun-07.webp": 1120,
  "/photos/drive/rnsmun-08.webp": 1120,
  "/photos/drive/rnsmun-09.webp": 1120,
  "/photos/drive/rnsmun-10.webp": 1120,
  "/photos/drive/rnsmun-11.webp": 1120,
  "/photos/drive/rnsmun-12.webp": 1120,
  "/photos/drive/rnsmun-13.webp": 1120,
  "/photos/drive/stormwater-audits-01.webp": 1120,
  "/photos/drive/stormwater-audits-02.webp": 1120,
  "/photos/events/art-exhibition/01.webp": 1440,
  "/photos/events/art-exhibition/02.webp": 1440,
  "/photos/events/art-exhibition/03.webp": 1440,
  "/photos/events/art-exhibition/04.webp": 1080,
  "/photos/events/art-exhibition/05.webp": 1080,
  "/photos/events/art-exhibition/06.webp": 1440,
  "/photos/events/atlas-2024/01.webp": 1440,
  "/photos/events/atlas-2024/02.webp": 1440,
  "/photos/events/atlas-2024/03.webp": 1440,
  "/photos/events/atlas-2024/04.webp": 1440,
  "/photos/events/atlas-2025/01.webp": 1170,
  "/photos/events/atlas-2025/02.webp": 1170,
  "/photos/events/atlas-2025/03.webp": 1170,
  "/photos/events/atlas-2025/04.webp": 1170,
  "/photos/events/atlas-2025/05.webp": 1170,
  "/photos/events/atlas-2025/06.webp": 1170,
  "/photos/events/atlas-2025/07.webp": 1170,
  "/photos/events/atlas-2025/08.webp": 1170,
  "/photos/events/atlas-2025/09.webp": 1170,
  "/photos/events/inauguration/01.webp": 1080,
  "/photos/events/inauguration/02.webp": 1080,
  "/photos/events/inauguration/03.webp": 1080,
  "/photos/events/inauguration/04.webp": 1080,
  "/photos/events/nexus-2024/01.webp": 1080,
  "/photos/events/nexus-2024/02.webp": 1080,
  "/photos/events/nexus-2024/03.webp": 1080,
  "/photos/events/nexus-2024/04.webp": 1080,
  "/photos/events/nexus-2024/05.webp": 1080,
  "/photos/events/nexus-2024/06.webp": 1440,
  "/photos/events/nexus-2024/07.webp": 1440,
  "/photos/events/nexus-2024/08.webp": 1440,
  "/photos/events/nexus-2024/09.webp": 1080,
  "/photos/events/nexus-2025/01.webp": 1440,
  "/photos/events/nexus-2025/02.webp": 1440,
  "/photos/events/nexus-2025/03.webp": 1029,
  "/photos/events/nexus-2025/04.webp": 1079,
  "/photos/events/nexus-2025/05.webp": 1440,
  "/photos/events/pedaluru/01.webp": 1440,
  "/photos/events/unicon/01.webp": 1440,
  "/photos/events/unicon/02.webp": 1080,
  "/photos/events/unicon/03.webp": 1440,
  "/photos/events/unicon/04.webp": 1080,
  "/photos/journey/inauguration-2023.webp": 1080,
  "/photos/journey/nexus-1-2024.webp": 1120,
  "/photos/journey/rnsmun-2026.webp": 1120,
  "/photos/nexus-2.webp": 1120
};

export function getThumbUrl(src: string): string {
  if (src in PHOTO_ORIGINAL_WIDTHS && src.startsWith("/photos/")) {
    return "/photos/thumbs/" + src.slice("/photos/".length);
  }
  return src;
}

export function getResponsiveSrcSet(src: string): string | undefined {
  const origW = PHOTO_ORIGINAL_WIDTHS[src];
  if (!origW) return undefined;
  return `${getThumbUrl(src)} 800w, ${src} ${origW}w`;
}

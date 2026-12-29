import type { ElementType } from "react";

interface SplitHeadlineProps {
  lines: readonly string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
}

/**
 * Editorial masked line-by-line heading structure for GSAP SplitText choreography.
 * Animates via `.split-line-inner` without random italic words or dot clutter.
 */
export function SplitHeadline({
  lines,
  as: Tag = "h2",
  className = "",
  lineClassName = "",
}: SplitHeadlineProps) {
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={`${line}-${i}`} className="split-line-mask">
          <span className={`split-line-inner ${lineClassName}`}>{line}</span>
        </span>
      ))}
    </Tag>
  );
}

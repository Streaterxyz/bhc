import Link from "next/link";
import type { ReactNode } from "react";

import type { InsightBlock } from "@/lib/insights";

/**
 * Renders the minimal inline syntax used in insight copy:
 * [label](href) links (internal via next/link) and **bold**.
 * Anything else is plain text — deliberately not a markdown engine.
 */
export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  // Split on links first, then bold within the remainder.
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  parts.forEach((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      out.push(
        href.startsWith("/") ? (
          <Link
            key={i}
            href={href}
            className="text-[color:var(--accent)] underline underline-offset-2 hover:opacity-80"
          >
            {label}
          </Link>
        ) : (
          <a
            key={i}
            href={href}
            className="text-[color:var(--accent)] underline underline-offset-2 hover:opacity-80"
          >
            {label}
          </a>
        ),
      );
      return;
    }
    part.split(/(\*\*[^*]+\*\*)/g).forEach((seg, j) => {
      const bold = seg.match(/^\*\*([^*]+)\*\*$/);
      if (bold) {
        out.push(
          <strong key={`${i}-${j}`} className="text-fg-primary font-semibold">
            {bold[1]}
          </strong>,
        );
      } else if (seg) {
        out.push(seg);
      }
    });
  });
  return out;
}

export function InsightBlockView({ block }: { block: InsightBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-fg-primary mt-12 mb-4">
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p className="text-fg-secondary leading-relaxed mb-5">
          {renderInline(block.text)}
        </p>
      );
    case "list":
      return (
        <ul className="space-y-3 mb-6">
          {block.items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-fg-secondary">
              <span className="text-[color:var(--accent)] mt-0.5" aria-hidden>
                →
              </span>
              <span className="leading-relaxed">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "stat":
      return (
        <figure className="my-8 rounded-2xl border border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.05] px-6 py-5">
          <p className="text-3xl lg:text-4xl font-extrabold tracking-tight text-[color:var(--accent)] mb-1">
            {block.value}
          </p>
          <figcaption className="text-sm text-fg-tertiary leading-snug">
            {block.label}
          </figcaption>
        </figure>
      );
    case "callout":
      return (
        <aside className="my-8 border-l-2 border-[color:var(--accent)] pl-5 text-fg-secondary leading-relaxed italic">
          {renderInline(block.text)}
        </aside>
      );
    case "table":
      return (
        <div className="my-8 overflow-x-auto rounded-xl border border-[color:var(--border-subtle)]">
          <table className="w-full text-sm">
            {block.caption && (
              <caption className="px-4 pt-4 pb-2 text-left text-[0.68rem] tracking-[0.14em] uppercase text-fg-muted font-semibold">
                {block.caption}
              </caption>
            )}
            <thead>
              <tr className="border-b border-[color:var(--border-default)] bg-bg-elevated">
                {block.headers.map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left text-[0.66rem] tracking-[0.12em] uppercase text-fg-muted font-semibold whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-[color:var(--border-subtle)] last:border-0"
                >
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className={`px-4 py-2.5 align-top ${
                        j === 0
                          ? "text-fg-primary font-semibold"
                          : "text-fg-secondary"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

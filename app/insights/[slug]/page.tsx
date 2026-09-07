import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { InsightBlockView } from "@/components/insights/blocks";
import {
  INSIGHTS,
  getInsightBySlug,
  publishedInsights,
  CATEGORY_LABELS,
} from "@/lib/insights";
import { insightSchema } from "@/lib/schema";

export function generateStaticParams() {
  // Drafts included: they render at their URL (noindex) for review.
  return INSIGHTS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight) return { title: "Article not found — BHC" };
  return {
    title: `${insight.title} — BHC`,
    description: insight.description,
    alternates: { canonical: `https://brendonhill.co/insights/${insight.slug}` },
    // Drafts stay out of the index until approved.
    robots: insight.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      title: insight.title,
      description: insight.description,
      type: "article",
    },
  };
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function InsightPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight) notFound();

  const related = publishedInsights()
    .filter((i) => i.slug !== insight.slug)
    .slice(0, 3);

  return (
    <>
      <Header />
      <main>
        {/* ────────────────── Article header ────────────────── */}
        <section className="bg-bg-base px-6 lg:px-12 pt-32 lg:pt-40 pb-10">
          <div className="mx-auto max-w-3xl">
            <nav className="mb-8 flex items-center gap-3 text-xs tracking-[0.16em] uppercase text-fg-tertiary">
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 hover:text-[color:var(--accent)] transition-colors"
              >
                <span aria-hidden>←</span> Insights
              </Link>
            </nav>
            <p className="eyebrow mb-4">{CATEGORY_LABELS[insight.category]}</p>
            <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] mb-5 text-fg-primary">
              {insight.title}
            </h1>
            <p className="text-lg text-fg-tertiary leading-relaxed mb-8">
              {insight.dek}
            </p>

            {/* Byline */}
            <div className="flex items-center gap-4 border-t border-b border-[color:var(--border-subtle)] py-4">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[color:var(--border-subtle)]">
                <Image
                  src="/headshots/Brendon.png"
                  alt="Brendon Hill"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div className="text-sm">
                <Link
                  href="/about"
                  className="font-semibold text-fg-primary hover:text-[color:var(--accent)] transition-colors"
                >
                  Brendon Hill
                </Link>
                <p className="text-fg-muted">
                  Hospitality consultant, 100+ venues ·{" "}
                  {formatDate(insight.publishedAt)}
                  {insight.updatedAt
                    ? ` · Updated ${formatDate(insight.updatedAt)}`
                    : ""}{" "}
                  · {insight.readingMinutes} min read
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ────────────────── TL;DR ────────────────── */}
        <section className="bg-bg-base px-6 lg:px-12">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-[color:var(--border-strong)] bg-bg-elevated p-6 lg:p-8">
              <p className="text-[0.68rem] tracking-[0.2em] uppercase text-[color:var(--accent)] font-bold mb-4">
                The short version
              </p>
              <ul className="space-y-3">
                {insight.takeaways.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-fg-secondary">
                    <span className="text-[color:var(--accent)] mt-0.5" aria-hidden>
                      ✓
                    </span>
                    <span className="leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ────────────────── Body ────────────────── */}
        <article className="bg-bg-base px-6 lg:px-12 py-12">
          <div className="mx-auto max-w-3xl">
            {insight.blocks.map((block, i) => (
              <InsightBlockView key={i} block={block} />
            ))}
          </div>
        </article>

        {/* ────────────────── FAQ ────────────────── */}
        {insight.faqs.length > 0 && (
          <section className="bg-bg-base px-6 lg:px-12 pb-16">
            <div className="mx-auto max-w-3xl">
              <p className="eyebrow mb-6">Questions Owners Ask</p>
              <dl className="divide-y divide-[color:var(--border-subtle)] border-t border-[color:var(--border-subtle)]">
                {insight.faqs.map((faq) => (
                  <div key={faq.q} className="py-6">
                    <dt className="text-base lg:text-lg font-semibold text-fg-primary mb-2">
                      {faq.q}
                    </dt>
                    <dd className="text-fg-secondary leading-relaxed">
                      {faq.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* ────────────────── CTA ────────────────── */}
        <section className="bg-bg-base px-6 lg:px-12 pb-20">
          <div className="mx-auto max-w-3xl rounded-2xl border border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.04] p-8 lg:p-10">
            {insight.cta === "training" ? (
              <>
                <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight text-fg-primary mb-3">
                  Find your venue&apos;s leaks this week.
                </h2>
                <p className="text-fg-secondary leading-relaxed mb-6 max-w-xl">
                  The full method — all five leaks, the frameworks and the
                  numbers to compare against — is in Brendon&apos;s free
                  30-minute training.
                </p>
                <Link
                  href="/training"
                  className="inline-flex items-center gap-2 bg-white text-black font-semibold px-7 py-3.5 rounded-full hover:bg-[color:var(--accent)] transition-colors"
                >
                  <span>Watch the free training</span>
                  <span aria-hidden>→</span>
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight text-fg-primary mb-3">
                  Talk to Brendon about your venue.
                </h2>
                <p className="text-fg-secondary leading-relaxed mb-6 max-w-xl">
                  Engagements start with a measured diagnostic — what&apos;s
                  leaking, what it&apos;s worth, and what to fix first.
                </p>
                <a
                  href="mailto:brendon@brendonhill.co"
                  className="inline-flex items-center gap-2 bg-white text-black font-semibold px-7 py-3.5 rounded-full hover:bg-[color:var(--accent)] transition-colors"
                >
                  <span>Email Brendon directly</span>
                  <span aria-hidden>→</span>
                </a>
              </>
            )}
          </div>
        </section>

        {/* ────────────────── Related ────────────────── */}
        {related.length > 0 && (
          <section className="bg-bg-base px-6 lg:px-12 pb-24 border-t border-[color:var(--border-subtle)] pt-12">
            <div className="mx-auto max-w-3xl">
              <p className="eyebrow mb-6">Keep Reading</p>
              <ul className="space-y-5">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/insights/${r.slug}`}
                      className="group block"
                    >
                      <span className="text-[0.66rem] tracking-[0.14em] uppercase text-fg-muted font-semibold">
                        {CATEGORY_LABELS[r.category]}
                      </span>
                      <span className="block text-lg font-bold text-fg-primary group-hover:text-[color:var(--accent)] transition-colors">
                        {r.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <JsonLd data={insightSchema(insight)} />
    </>
  );
}

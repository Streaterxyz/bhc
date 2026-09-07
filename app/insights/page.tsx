import type { Metadata } from "next";
import Link from "next/link";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CTABlock } from "@/components/marketing/CTABlock";
import { publishedInsights, CATEGORY_LABELS } from "@/lib/insights";

export const metadata: Metadata = {
  title: "Insights — Venue Profit, Operations & Benchmarks — BHC",
  description:
    "Practical guides for Australian venue owners from Brendon Hill Consultancy: labour benchmarks, profit leaks, menu margins and real turnaround case studies — with the numbers.",
  alternates: { canonical: "https://brendonhill.co/insights" },
};

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function InsightsPage() {
  const articles = publishedInsights();

  return (
    <>
      <Header />
      <main>
        <section className="bg-bg-base px-6 lg:px-12 pt-32 lg:pt-40 pb-16 lg:pb-20">
          <div className="max-w-[1440px] mx-auto">
            <p className="eyebrow mb-5">Insights</p>
            <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] mb-6 max-w-3xl">
              The numbers behind profitable venues.
            </h1>
            <p className="text-lg text-fg-secondary max-w-2xl">
              Benchmarks, profit-leak frameworks and real turnaround stories
              from 100+ venues — written by Brendon Hill, with the dollar
              figures left in.
            </p>
          </div>
        </section>

        <section className="bg-bg-base px-6 lg:px-12 pb-24 lg:pb-32">
          <div className="max-w-[1440px] mx-auto">
            {articles.length === 0 ? (
              <p className="text-fg-tertiary border-t border-[color:var(--border-subtle)] pt-10">
                First articles landing shortly — in the meantime, the{" "}
                <Link
                  href="/training"
                  className="text-[color:var(--accent)] underline underline-offset-2"
                >
                  free 30-minute training
                </Link>{" "}
                covers the five profit leaks in full.
              </p>
            ) : (
              <ul className="divide-y divide-[color:var(--border-subtle)] border-t border-[color:var(--border-subtle)]">
                {articles.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/insights/${a.slug}`}
                      className="group grid gap-3 py-10 lg:grid-cols-[220px_1fr] lg:gap-12"
                    >
                      <div className="text-[0.68rem] tracking-[0.16em] uppercase text-fg-muted font-semibold">
                        <span className="text-[color:var(--accent)]">
                          {CATEGORY_LABELS[a.category]}
                        </span>
                        <span className="block mt-1">
                          {formatDate(a.publishedAt)} · {a.readingMinutes} min
                        </span>
                      </div>
                      <div>
                        <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight text-fg-primary mb-2 group-hover:text-[color:var(--accent)] transition-colors">
                          {a.title}
                        </h2>
                        <p className="text-fg-tertiary max-w-2xl leading-relaxed">
                          {a.dek}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <CTABlock />
      </main>
      <Footer />
    </>
  );
}

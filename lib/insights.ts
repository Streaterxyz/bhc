/**
 * Insights — long-form articles for the SEO/GEO content engine.
 *
 * Managed in code like lib/projects.ts (no CMS yet). Each article is a
 * typed block list so the renderer, Article JSON-LD and FAQPage schema all
 * derive from one source of truth.
 *
 * Editorial rules (from the search strategy):
 *  - Brendon byline; every claim either comes from a published BHC case
 *    study or is framed as an honest market range — never false precision.
 *  - Front-load the answer (TL;DR takeaways), keep claims quotable, keep
 *    FAQ blocks genuine questions owners ask.
 *  - `draft: true` articles render at their URL with noindex and are
 *    excluded from the listing + sitemap — the approval loop before
 *    anything goes live to search engines.
 *
 * Inline text supports [label](href) links and **bold** — see
 * renderInline() in components/insights/blocks.tsx.
 */

export type InsightBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "stat"; value: string; label: string }
  | { type: "callout"; text: string }
  | {
      type: "table";
      caption?: string;
      headers: string[];
      rows: string[][];
    };

export type InsightFaq = { q: string; a: string };

export type InsightCategory =
  | "hiring"
  | "benchmarks"
  | "profit-leaks"
  | "case-study";

export const CATEGORY_LABELS: Record<InsightCategory, string> = {
  hiring: "Hiring a Consultant",
  benchmarks: "Benchmarks",
  "profit-leaks": "Profit Leaks",
  "case-study": "Case Study",
};

export type Insight = {
  slug: string;
  /** On-page H1. */
  title: string;
  /** Meta description (≤160 chars). */
  description: string;
  /** Standfirst under the H1. */
  dek: string;
  category: InsightCategory;
  publishedAt: string; // ISO date
  updatedAt?: string; // ISO date
  readingMinutes: number;
  /** Excluded from listing + sitemap and rendered noindex until approved. */
  draft: boolean;
  /** TL;DR box — the front-loaded answers AI assistants lift. */
  takeaways: string[];
  blocks: InsightBlock[];
  faqs: InsightFaq[];
  /** Which funnel the closing CTA points at. */
  cta: "training" | "consulting";
};

export const INSIGHTS: Insight[] = [
  // ────────────────────────────────────────────────────────────────
  // 1 — Hiring battleground
  // ────────────────────────────────────────────────────────────────
  {
    slug: "hospitality-consultant-cost-australia",
    title:
      "What a Hospitality Consultant Costs in Australia — and When You Don't Need One",
    description:
      "Honest 2026 price ranges for hospitality consultants in Australia — hourly, day rate, project and retainer — plus the situations where hiring one is the wrong move.",
    dek: "The industry doesn't publish its prices, so owners go in blind. Here are the real ranges we see across the Australian market — and the honest answer about when a consultant isn't what your venue needs.",
    category: "hiring",
    publishedAt: "2026-09-06",
    readingMinutes: 7,
    draft: true,
    takeaways: [
      "Australian hospitality consultants typically charge $150–$350/hour, $1,500–$3,000+ per day, or $5,000–$50,000+ for defined projects. Ongoing retainers usually run $2,000–$10,000 a month depending on scope and venue count.",
      "Price tracks three things: the consultant's operating track record, whether they implement or just advise, and whether results are measured in dollars.",
      "You probably don't need a consultant if you can't yet act on advice, if the problem is one specific skill gap, or if cash is so tight that fees would deepen the hole — fix the measurable basics first.",
      "A good engagement pays for itself out of found profit. If a consultant can't explain how their fee maps to a dollar outcome, keep looking.",
    ],
    blocks: [
      {
        type: "p",
        text: "Ask five hospitality consultants what they charge and you'll get five carefully vague answers. That's not always evasiveness — engagements genuinely vary — but it leaves venue owners making one of their bigger operating decisions with no reference points at all. This guide gives you the reference points, based on what we see across the Australian market and how we price our own work at [BHC](/about).",
      },
      { type: "h2", text: "The four pricing models (and 2026 ranges)" },
      {
        type: "table",
        caption: "Typical Australian hospitality consulting rates, 2026",
        headers: ["Model", "Typical range (AUD)", "Best for"],
        rows: [
          [
            "Hourly",
            "$150–$350/hr",
            "One-off advice, menu reviews, short diagnostics",
          ],
          [
            "Day rate",
            "$1,500–$3,000+/day",
            "On-site audits, training days, opening support",
          ],
          [
            "Project",
            "$5,000–$50,000+",
            "Defined outcomes: turnaround, opening, beverage program",
          ],
          [
            "Retainer",
            "$2,000–$10,000/mo",
            "Ongoing advisory across one or more venues",
          ],
        ],
      },
      {
        type: "p",
        text: "The spread is wide because the market includes everyone from a chef doing menu consults on the side to firms running multi-venue group transformations. Three factors explain most of the difference in price — and in results.",
      },
      { type: "h2", text: "What actually determines the price" },
      {
        type: "list",
        items: [
          "**Operating scars.** Consultants who have run venues — rosters, suppliers, 70-hour weeks — charge more than career advisors, and are usually worth more, because their recommendations survive contact with a real service.",
          "**Advice vs implementation.** A report is cheap. Someone who stands in your venue, retrains the team and rebuilds the roster with your managers costs more and changes more. Ask specifically: who does the doing?",
          "**Measured outcomes.** The best engagements are framed in dollars found — labour percentage down, beverage margin up, a number on the table. Consultants who measure their own impact price with confidence; ones who don't, hedge.",
        ],
      },
      { type: "h2", text: "When you don't need a consultant" },
      {
        type: "p",
        text: "This is the part of the conversation the industry skips, so let's not. There are at least three situations where hiring a consultant is the wrong move:",
      },
      {
        type: "list",
        items: [
          "**You can't act on advice yet.** If the venue has no functioning rostering, costing or stock routine, a strategy engagement will produce a document, not a result. Get the measurable basics running first — even imperfectly.",
          "**The problem is one skill.** A cocktail list that needs work, a head chef who needs costing training — hire the specific specialist or course, not a general consultant.",
          "**Cash is critically tight.** If fees would deepen the hole, start with what you can measure and fix yourself. Most venues can find their first few thousand dollars a month of leaks — roster, menu, suppliers — with a structured self-audit before anyone external walks in. Our [free 30-minute training](/training) exists precisely for this stage.",
        ],
      },
      { type: "h2", text: "What a good engagement looks like" },
      {
        type: "p",
        text: "Across our own work — from single-venue turnarounds to group-wide standards for multi-venue operators — the engagements that produce published-number results share a shape: a diagnostic first (find and price the leaks), foundations second (people, systems, training), growth last (menus, activations, sales culture). Our [case studies](/#selected-work-heading) show what that looks like with real figures attached, including a venue taken from −10% profit to a [$393,600 annual turnaround](/insights/393600-venue-turnaround).",
      },
      {
        type: "callout",
        text: "The one-question filter: ask any consultant you're considering, \"What number will be different in 90 days, and how will we measure it?\" A confident, specific answer is worth more than any brochure.",
      },
    ],
    faqs: [
      {
        q: "How much does a restaurant consultant charge in Australia?",
        a: "Most Australian restaurant and hospitality consultants charge $150–$350 per hour or $1,500–$3,000+ per day in 2026. Defined projects (turnarounds, openings, beverage programs) typically run $5,000–$50,000+ and monthly retainers $2,000–$10,000, depending on scope and venue count.",
      },
      {
        q: "Is a hospitality consultant worth it?",
        a: "When the engagement is measured in dollars, usually yes — a venue leaking a few thousand dollars a month on its roster, menu and suppliers can recover multiples of a typical fee. It's not worth it when the venue can't yet act on advice, when the problem is a single skill gap, or when cash is too tight to carry fees.",
      },
      {
        q: "What results should I expect from a hospitality consultant?",
        a: "Expect a specific number to move: labour cost percentage, beverage margin, or profit found per month — with a baseline measured at the start. Published BHC results include a $393,600 annual profit turnaround at one venue and sustained 15%+ month-on-month beverage margin growth at a club resort.",
      },
      {
        q: "How long does a consulting engagement usually run?",
        a: "Short diagnostics run days to weeks. Meaningful turnaround and development engagements in our experience run 12–18 months, because embedding systems and training people takes longer than writing recommendations.",
      },
    ],
    cta: "consulting",
  },

  // ────────────────────────────────────────────────────────────────
  // 2 — Benchmark battleground
  // ────────────────────────────────────────────────────────────────
  {
    slug: "venue-labour-cost-benchmarks-australia",
    title:
      "Venue Labour Costs in Australia: Real Benchmarks — and the Two Days Quietly Killing Your Week",
    description:
      "Australian venue labour cost benchmarks by venue type (2026), why weekly averages hide the damage, and the daily measurement that found one venue $83,200 a year.",
    dek: "Every owner knows the textbook number. Almost nobody measures labour the way it actually leaks — day by day. Here are the honest benchmarks, and the measurement change that matters more than any of them.",
    category: "benchmarks",
    publishedAt: "2026-09-06",
    readingMinutes: 6,
    draft: true,
    takeaways: [
      "Classic Australian guidance says labour should run 28–32% of revenue, but for full-service venues in Sydney, Melbourne and Brisbane, 33–42% is common once penalty rates and superannuation are counted honestly.",
      "Weekly averages hide the problem: most venues have two days a week where labour runs far past any benchmark — quiet days staffed like busy ones — buried under two good days.",
      "Measure labour daily: (wages + super + penalties for the day) ÷ (revenue for the day). A quiet Monday can quietly run past 68% while the weekly average looks respectable.",
      "Fixing the worst two days — not cutting service on the good ones — is how one BHC client venue recovered $83,200 a year without touching service quality.",
    ],
    blocks: [
      {
        type: "p",
        text: "Labour is the biggest controllable cost in an Australian venue, and the most emotionally loaded — every hour on the roster is a person. That's exactly why it needs honest numbers. This piece gives you the benchmark ranges we work from, and then the more important thing: the measurement change that finds the money the benchmarks miss.",
      },
      { type: "h2", text: "The benchmarks (with the caveat that matters)" },
      {
        type: "table",
        caption:
          "Indicative labour cost benchmarks, % of revenue, Australian venues 2026 — including superannuation and penalty rates",
        headers: ["Venue type", "Target range", "Common reality"],
        rows: [
          ["Cafés / QSR", "25–32%", "28–36%"],
          ["Casual dining", "30–36%", "32–40%"],
          ["Full-service restaurants", "32–38%", "35–42%"],
          ["Pubs & clubs (F&B ops)", "28–35%", "30–40%"],
        ],
      },
      {
        type: "p",
        text: "Two caveats. First, always count superannuation and penalty rates in the numerator — benchmarks quoted without them are fantasy, and Australian penalty structures move the number materially on weekends and public holidays. Second, and more importantly: **the weekly percentage is the wrong lens entirely.**",
      },
      { type: "h2", text: "The two days killing your week" },
      {
        type: "p",
        text: "Across the venues we audit, the pattern repeats so reliably we treat it as a rule: a venue's weekly labour percentage looks acceptable, and inside it are two days — usually early-week — running catastrophically over. A busy Friday and Saturday at 26% buys forgiveness for a Monday and Tuesday staffed for a crowd that never comes.",
      },
      {
        type: "stat",
        value: "68%+",
        label:
          "Daily labour percentage we routinely find on a venue's quietest trading days — hidden inside a healthy-looking weekly average",
      },
      {
        type: "p",
        text: "The fix starts with measurement, not cuts. Take last week's roster and yesterday's takings and compute one number per day: total labour cost for the day (wages + super + penalties) divided by revenue for the day. Most owners have never seen their venue this way, and the two problem days announce themselves immediately.",
      },
      { type: "h2", text: "Fix the right days, not the good ones" },
      {
        type: "list",
        items: [
          "**Re-shape, don't slash.** The goal on a quiet day is a roster matched to actual covers — staggered starts, split roles, an honest look at opening hours — not skeleton service on your busiest nights.",
          "**Colour-code the week.** We roster against a simple traffic-light view of daily labour percentage. When managers can see the number per day, they defend it per day.",
          "**Protect the guest experience.** Every recommendation has to survive service. One BHC client venue recovered **$83,200 a year** from this exact process — daily measurement, two problem days re-shaped — without touching service quality on peak nights.",
        ],
      },
      {
        type: "callout",
        text: "If your payroll has crept past the benchmarks above — or you've simply never seen your labour percentage day by day — that measurement is the single most valuable 20 minutes you can spend on the business this week. The full method, with the roster framework, is in our free 30-minute training.",
      },
    ],
    faqs: [
      {
        q: "What percentage of revenue should labour be in an Australian restaurant?",
        a: "Indicatively 28–38% of revenue depending on venue type — cafés and QSR at the lower end (25–32%), full-service restaurants higher (32–38%) — always counting superannuation and penalty rates. Many Australian full-service venues actually run 35–42% in 2026, which is where the recoverable money usually sits.",
      },
      {
        q: "Do labour benchmarks include superannuation and penalty rates?",
        a: "They must, or they're meaningless. Superannuation and Australian penalty rates materially change the number, particularly for venues trading weekends and public holidays. Always compare like for like: fully loaded labour cost against revenue.",
      },
      {
        q: "How do I reduce labour costs without hurting service?",
        a: "Measure labour daily rather than weekly, find the two worst days, and re-shape those rosters to actual demand — staggered starts, adjusted hours, matched staffing. Cutting peak-service staffing is usually the wrong lever; one venue recovered $83,200 a year purely by fixing its quiet days.",
      },
      {
        q: "Why does my weekly labour percentage look fine when the venue isn't making money?",
        a: "Because weekly averages let two strong trading days hide two disastrous ones. A venue can run 26% labour on Saturday and 68% on Monday and average out respectable. The leak lives in the daily numbers.",
      },
    ],
    cta: "training",
  },

  // ────────────────────────────────────────────────────────────────
  // 3 — Problem battleground
  // ────────────────────────────────────────────────────────────────
  {
    slug: "profit-leaks-australian-venues",
    title: "The 5 Profit Leaks Draining Australian Venues — With the Numbers",
    description:
      "The five places Australian restaurants, bars and pubs quietly lose profit — roster, menu, stock, suppliers and sales — with real dollar figures from published BHC case studies.",
    dek: "Busy venue, empty bank account? After 100+ venues, we see the same five leaks almost every time. None of them look like problems. They look like a normal week.",
    category: "profit-leaks",
    publishedAt: "2026-09-06",
    readingMinutes: 8,
    draft: true,
    takeaways: [
      "Struggling venues rarely have a sales problem — they have quiet leaks in the roster, the menu, the stock room, the supplier invoices and the sales culture.",
      "Each leak hides in plain sight: an over-staffed Monday, a signature dish that loses money per plate, 'accounted-for' stock that never hit the till, prices that crept 3% a year, and upsells that never happen.",
      "Documented recoveries across BHC client venues include $83,200/yr from the roster, ~$30k/yr from menu re-engineering, ~$18k/yr from supplier auditing and $100k+/yr from one structured upsell.",
      "You can find your first leak tonight: every one of the five has a 20-minute first check an owner can run without any external help.",
    ],
    blocks: [
      {
        type: "p",
        text: "When a venue is busy but the bank balance doesn't match the effort, owners reach for a sales fix: more marketing, more covers, more events. After working across more than one hundred venues, we can tell you the problem is almost never sales. It's leaks — small, quiet, structural — and they cluster in the same five places so consistently that we built our whole [diagnostic method](/training) around them.",
      },
      { type: "h2", text: "Leak 1 — The roster (the biggest, and the most hidden)" },
      {
        type: "p",
        text: "Not the weekly wage bill — the daily one. Nearly every venue has two days a week where labour quietly runs past 50, 60, even 68% of that day's revenue, hidden inside a respectable weekly average. Quiet days staffed like busy ones are the single largest leak we find.",
      },
      {
        type: "stat",
        value: "$83,200/yr",
        label:
          "Recovered at one client venue by measuring labour daily and re-shaping its two worst days — service quality untouched",
      },
      {
        type: "p",
        text: "**First check tonight:** compute yesterday's labour percentage — wages plus super plus penalties, divided by the day's revenue. Then do it for the whole week, per day. The two problem days will introduce themselves. Full benchmarks are in our [labour cost guide](/insights/venue-labour-cost-benchmarks-australia).",
      },
      { type: "h2", text: "Leak 2 — The ego item on your menu" },
      {
        type: "p",
        text: "Almost every menu has one: the dish the owner or chef loves, that guests love, that loses money every time it sells. Costs drifted since it was priced, the garnish grew, the portion crept — and because it sells well, it bleeds well. Menu engineering isn't about cutting the food budget; it's about knowing, per item, what each sale earns.",
      },
      {
        type: "stat",
        value: "+$30k/yr",
        label:
          "The swing at one client kitchen after re-engineering the menu — from a drain into a profit centre",
      },
      {
        type: "p",
        text: "**First check tonight:** pick your five best sellers and cost the plate honestly — every component, current supplier prices. At least one result usually surprises the room.",
      },
      { type: "h2", text: "Leak 3 — Stock that's 'accounted for'" },
      {
        type: "p",
        text: "One venue we worked with lost eighteen bottles of premium vodka in a single weekend, with zero theft involved. Free-pours, over-spec cocktails, undocumented spillage, mates' rates that never hit the till. Stock leaks don't look like crime — they look like generosity, and like a normal busy weekend.",
      },
      {
        type: "p",
        text: "**First check tonight:** pick one fast-moving premium line. Count it Friday, count it Sunday night, and reconcile against till sales. The gap — poured but never sold — is the leak, priced.",
      },
      { type: "h2", text: "Leak 4 — Supplier price creep" },
      {
        type: "p",
        text: "No single invoice looks wrong. But prices creep a few percent at a time, order minimums nudge upward, and nobody re-tenders — three years later you're paying thousands more for the same case of stock than the venue across the road. Suppliers aren't villains; un-audited relationships just drift in one direction.",
      },
      {
        type: "stat",
        value: "~$18k/yr",
        label:
          "Hidden supplier cost increases stopped at one venue through structured invoice auditing and renegotiation",
      },
      {
        type: "p",
        text: "**First check tonight:** pull the same supplier's invoice from this month and 18 months ago and compare unit prices line by line. Twenty minutes, one highlighter.",
      },
      { type: "h2", text: "Leak 5 — The sales that never happen" },
      {
        type: "p",
        text: "The only leak on the revenue side, and the fastest to fix: your team takes orders instead of making recommendations. The solution isn't pushy selling — it's structure. One hero item, one confident recommendation, every table.",
      },
      {
        type: "stat",
        value: "$100k+/yr",
        label:
          "Added at one venue through a single structured upsell play built around a $3 dish — no pushy selling involved",
      },
      {
        type: "p",
        text: "**First check tonight:** stand on the floor for one service and count how many tables receive any recommendation at all. The number is usually near zero, and it reframes everything.",
      },
      { type: "h2", text: "The pattern behind all five" },
      {
        type: "p",
        text: "None of these leaks look like problems — that's what makes them dangerous, and what makes them fixable. They're measurement gaps, not character flaws, and every one has a system that closes it permanently. The five checks above are the manual version; the full walkthrough — with the frameworks we use inside client venues, including the one that went from [−10% to a $393,600 turnaround](/insights/393600-venue-turnaround) — is in our [free 30-minute training](/training).",
      },
    ],
    faqs: [
      {
        q: "Why is my venue busy but not making money?",
        a: "Almost always because of profit leaks rather than a sales problem: labour running far over benchmark on quiet days, menu items that lose money per sale, stock poured but never sold, supplier prices that have crept for years, and an absence of structured upselling. Each is measurable and fixable.",
      },
      {
        q: "What are the biggest profit leaks in a restaurant or pub?",
        a: "In order of typical size across 100+ venues: the roster (quiet days staffed like busy ones), the menu (unprofitable popular items), stock variance (poured-not-sold), supplier price creep, and missing upsell structure. Documented recoveries range from ~$18k to $100k+ per year per leak.",
      },
      {
        q: "How do I find profit leaks in my venue?",
        a: "Run the five 20-minute checks: daily (not weekly) labour percentage, honest plate costing on your top five sellers, a weekend count-and-reconcile on one premium stock line, an 18-month invoice comparison from one supplier, and one service spent counting how many tables get a recommendation.",
      },
      {
        q: "How much money do venues typically recover by fixing profit leaks?",
        a: "It varies with venue size, but published BHC case-study figures include $83,200/yr from roster re-shaping, roughly $30k/yr from menu re-engineering, about $18k/yr from supplier auditing, $100k+/yr from one structured upsell, and one venue's combined $393,600 annual turnaround.",
      },
    ],
    cta: "training",
  },

  // ────────────────────────────────────────────────────────────────
  // 4 — Case-study narrative
  // ────────────────────────────────────────────────────────────────
  {
    slug: "393600-venue-turnaround",
    title:
      "From −10% to a $393,600 Turnaround: Anatomy of a Venue Rescue",
    description:
      "How a busy Sydney venue running at −10% profit found $393,600 a year — same customers, same venue — by fixing five systems in sequence.",
    dek: "Great product, packed weekends, an owner doing 70-hour weeks — and the venue was going backwards. This is what we actually changed, in the order we changed it.",
    category: "case-study",
    publishedAt: "2026-09-06",
    readingMinutes: 6,
    draft: true,
    takeaways: [
      "The venue was busy and running at −10% profit: the problem was never demand — it was five leaking systems compounding each other.",
      "The turnaround touched no marketing and added no covers: the $393,600 a year was found inside the existing operation — roster, menu, stock, suppliers and sales structure.",
      "Sequence mattered: measure first, fix labour second (biggest lever), then menu and stock, then suppliers, then sales culture — each phase funding the next.",
      "The same five-system audit applies to any food-and-beverage venue, and the first pass takes an evening, not an engagement.",
    ],
    blocks: [
      {
        type: "p",
        text: "From the street, this venue looked like a success story: strong product, loyal regulars, packed weekends. From the office, it was dying. The owner was working 70-hour weeks, hadn't paid himself properly in months, and the venue was running at roughly **−10% profit** — every busy service digging the hole slightly deeper. If that combination sounds impossible, it isn't. It's common. It just doesn't get talked about.",
      },
      { type: "h2", text: "The diagnosis: nothing was broken, everything was leaking" },
      {
        type: "p",
        text: "The first weeks were measurement, not change. No single number was catastrophic — which is exactly why the situation had persisted. Labour ran far over benchmark on quiet days and hid inside the weekly average. Popular menu items earned less than anyone assumed, and one earned less than nothing. Stock left the building faster than the till recorded. Supplier prices had crept, un-tendered, for years. And on the floor, a capable team took orders beautifully and recommended almost nothing.",
      },
      {
        type: "callout",
        text: "Five leaks, none dramatic, all compounding. This is the profile we now see across most struggling venues — the full framework is in [The 5 Profit Leaks Draining Australian Venues](/insights/profit-leaks-australian-venues).",
      },
      { type: "h2", text: "The sequence: why order mattered more than effort" },
      {
        type: "list",
        items: [
          "**Phase 1 — Labour.** The biggest lever moved first. Daily labour measurement replaced the weekly average, and the two worst days were re-shaped to actual demand — peak-service staffing untouched. This produced cash flow relief within weeks and bought trust for everything that followed.",
          "**Phase 2 — Menu and stock.** Every plate honestly costed, the money-losers re-engineered or re-priced, and simple stock accountability introduced on the fast-moving premium lines. The kitchen went from a silent drain to a contributor.",
          "**Phase 3 — Suppliers.** With the operation measurable, invoices were audited line-by-line against history and key relationships renegotiated from evidence rather than sentiment.",
          "**Phase 4 — Sales structure.** Last, deliberately: a simple recommendation framework for the floor team — one hero item, one confident suggestion per table, no pushy selling. Revenue-side gains landed on top of a now-profitable cost base instead of leaking straight back out.",
        ],
      },
      { type: "h2", text: "The result" },
      {
        type: "stat",
        value: "$393,600/yr",
        label:
          "Annual profit turnaround — same venue, same customers, no additional marketing spend",
      },
      {
        type: "p",
        text: "Eighteen months after the first measurement week, the venue's identified and implemented improvements totalled **$393,600 a year**. The customers didn't change. The concept didn't change. What changed was that five systems stopped leaking — and, just as importantly, the owner got a measurable business and his weeks back.",
      },
      { type: "h2", text: "What transfers to your venue" },
      {
        type: "p",
        text: "The specific dollars are this venue's. The method is not. Measure before changing anything; take labour first because it's the biggest lever and the fastest trust-builder; let each phase fund the next; and build the sales culture last, once the cost base can hold what it catches. The first pass of that audit — the five checks, with the numbers to compare against — is exactly what we teach in the [free 30-minute training](/training), and the deeper engagement version is what [BHC does for client venues](/about).",
      },
    ],
    faqs: [
      {
        q: "Can a busy venue really be losing money?",
        a: "Yes — routinely. A venue can run strong covers and still sit at negative profit when labour is mis-shaped on quiet days, popular menu items under-earn, stock leaks, supplier prices have crept and nothing is upsold. Busy-but-broke is one of the most common profiles in Australian hospitality.",
      },
      {
        q: "How long does a venue turnaround take?",
        a: "Cash-flow relief from roster re-shaping typically lands within weeks, while a full turnaround — systems embedded, team trained, results sustained — realistically runs 12–18 months. This venue's $393,600 annual figure was measured across an 18-month engagement.",
      },
      {
        q: "Did the turnaround require more customers or marketing?",
        a: "No. The engagement added no marketing spend and chased no additional covers. The entire $393,600 was found inside the existing operation: labour, menu, stock, suppliers and sales structure.",
      },
      {
        q: "What should a struggling venue fix first?",
        a: "Measurement, then labour. Daily labour percentage is usually the biggest lever, the fastest to move, and the one that funds the rest of the work. Menu and stock come next, suppliers after that, and sales structure last — so the gains land on a sound cost base.",
      },
    ],
    cta: "training",
  },
];

export function getInsightBySlug(slug: string): Insight | undefined {
  return INSIGHTS.find((i) => i.slug === slug);
}

/** Listing/sitemap surface — approved articles only. */
export function publishedInsights(): Insight[] {
  return INSIGHTS.filter((i) => !i.draft);
}

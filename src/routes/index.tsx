import { createFileRoute, Link } from "@tanstack/react-router";
import { CURRICULUM, PLAYABLE } from "@/lib/curriculum";
import { UserBar } from "@/components/UserBar";
import { toBn } from "@/lib/assessment-data";
import { useEffect, useState } from "react";
import { fetchToolKeys } from "@/lib/tools-db";

type Search = { c?: number | undefined; s?: number | undefined };

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const c = Number(s['c']), sub = Number(s['s']);
    return { ...(Number.isInteger(c) ? { c } : {}), ...(Number.isInteger(sub) ? { s: sub } : {}) };
  },
  head: () => ({
    meta: [
      { title: "ধারাবাহিক মূল্যায়ন — শ্রেণি, বিষয় ও অধ্যায়" },
      { name: "description", content: "প্রথম থেকে পঞ্চম শ্রেণির প্রতিটি বিষয়ের অধ্যায়ভিত্তিক খেলাভিত্তিক মূল্যায়ন।" },
      { property: "og:title", content: "ধারাবাহিক মূল্যায়ন — শ্রেণি, বিষয় ও অধ্যায়" },
      { property: "og:description", content: "প্রথম থেকে পঞ্চম শ্রেণির অধ্যায়ভিত্তিক খেলাভিত্তিক মূল্যায়ন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Browse,
});

const EMOJI = ["🌱", "🌿", "🌳", "🍎", "⭐"];

function Browse() {
  const { c, s } = Route.useSearch();
  const cls = c !== undefined ? CURRICULUM[c] : undefined;
  const [db, setDb] = useState<Record<string, number>>({});
  useEffect(() => { fetchToolKeys().then(setDb); }, []);
  const subj = cls && s !== undefined ? cls.subjects[s] : undefined;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-10">
      <UserBar />
      <nav className="flex flex-wrap items-center gap-2 text-base font-semibold">
        <Link to="/" search={{}} className="rounded-full bg-card px-3 py-1 shadow-pop">সব শ্রেণি</Link>
        {cls && <>›<Link to="/" search={{ c }} className="rounded-full bg-card px-3 py-1 shadow-pop">{cls.name} শ্রেণি</Link></>}
        {subj && <>›<span className="rounded-full bg-primary px-3 py-1 text-primary-foreground shadow-pop">{subj.name}</span></>}
      </nav>

      {!cls && (
        <>
          <h1 className="text-4xl font-extrabold">শ্রেণি বেছে নাও</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM.map((k, i) => (
              <Link key={k.name} to="/" search={{ c: i }} className="tile flex items-center gap-4 p-5">
                <span className="text-5xl">{EMOJI[i]}</span>
                <span className="font-display text-2xl font-bold">{k.name} শ্রেণি</span>
              </Link>
            ))}
          </div>
        </>
      )}

      {cls && !subj && (
        <>
          <h1 className="text-3xl font-extrabold">{cls.name} শ্রেণি — বিষয়</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cls.subjects.map((sb, j) => (
              <Link key={sb.name} to="/" search={{ c, s: j }} className="tile space-y-1 p-5">
                <span className="block font-display text-xl font-bold leading-tight">{sb.name}</span>
                <span className="block text-sm text-muted-foreground">{toBn(sb.chapters.length)} টি অধ্যায়</span>
              </Link>
            ))}
          </div>
        </>
      )}

      {cls && subj && (
        <>
          <h1 className="text-3xl font-extrabold">{subj.name} — অধ্যায়</h1>
          <div className="grid gap-3 sm:grid-cols-2">
            {subj.chapters.map((ch, k) => {
              const href = PLAYABLE[`${c}/${s}/${k}`];
              const code = db[`${c}/${s}/${k}`];
              if (!href && code) return (
                <Link key={k} to="/tool/$code" params={{ code: String(code) }} className="tile flex items-center justify-between gap-3 border-primary/60 p-4">
                  <span className="font-semibold">{ch}</span>
                  <span className="shrink-0 font-semibold text-primary">শুরু করো ▶</span>
                </Link>
              );
              return href ? (
                <Link key={k} to={href as "/play"} className="tile flex items-center justify-between gap-3 border-primary/60 p-4">
                  <span className="font-semibold">{ch}</span>
                  <span className="shrink-0 font-semibold text-primary">শুরু করো ▶</span>
                </Link>
              ) : (
                <div key={k} className="tile flex items-center justify-between gap-3 p-4 opacity-70">
                  <span className="font-semibold">{ch}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">শীঘ্রই আসছে</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { TESTIMONIALS, type Testimonial } from "@/lib/testimonials-data";

/**
 * Section Témoignages clients.
 * Ne s'affiche QUE lorsqu'au moins un témoignage publié existe dans Supabase
 * (aucune fausse citation n'est jamais affichée).
 */
export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>(TESTIMONIALS);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    supabase
      .from("testimonials")
      .select("id, author_name, author_role, quote, project_url, sort_order, published")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (cancelled || !data || data.length === 0) return;
        setItems(
          data.map((row) => ({
            id: row.id as string,
            order: (row.sort_order as number) ?? 0,
            authorName: row.author_name as string,
            authorRole: (row.author_role as string) ?? "",
            quote: row.quote as string,
            projectUrl: (row.project_url as string | null) ?? undefined,
            published: Boolean(row.published),
          }))
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      id="temoignages"
      aria-labelledby="temoignages-title"
      className="w-full border-b border-ink/10 bg-paper"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span>Témoignages</span>
          </p>
          <h2
            id="temoignages-title"
            className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
          >
            Ils m’ont fait{" "}
            <span className="font-serif font-normal italic text-accent">
              confiance
            </span>
          </h2>
        </Reveal>

        <Reveal
          className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          stagger
          staggerStep={0.07}
        >
          {items.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-ink/10 bg-surface p-7 shadow-[0_14px_34px_-20px_rgba(14,13,11,0.16)]"
            >
              <blockquote className="font-serif text-xl italic leading-relaxed text-ink">
                « {item.quote} »
              </blockquote>
              <figcaption className="mt-6 flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
                <div>
                  <p className="font-display text-base font-bold text-ink">
                    {item.authorName}
                  </p>
                  {item.authorRole ? (
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                      {item.authorRole}
                    </p>
                  ) : null}
                </div>
                {item.projectUrl ? (
                  <a
                    href={item.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Voir le projet de ${item.authorName}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-accent hover:bg-accent hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

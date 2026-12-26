"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Reveal from "@/components/Reveal";
import { FAQ_ITEMS, type FaqItem } from "@/lib/faq-data";
import { getSupabaseBrowserClient } from "@/lib/supabase";

/**
 * FAQ courte et accessible (accordéon natif `<details>/<summary>`).
 * Rendu statique immédiat depuis `lib/faq-data.ts`, puis synchronisé
 * avec Supabase s'il existe des questions publiées.
 */
export default function Faq() {
  const [items, setItems] = useState<FaqItem[]>(FAQ_ITEMS);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    supabase
      .from("faqs")
      .select("id, question, answer, sort_order, published")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        if (cancelled || !data || data.length === 0) return;
        setItems(
          data.map((row) => ({
            id: row.id as string,
            order: (row.sort_order as number) ?? 0,
            question: row.question as string,
            answer: row.answer as string,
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
      id="faq"
      aria-labelledby="faq-title"
      className="w-full border-b border-ink/10 bg-paper-2"
    >
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="min-w-0 lg:col-span-5">
          <Reveal>
            <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
              <span>FAQ</span>
            </p>
            <h2
              id="faq-title"
              className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
            >
              Questions{" "}
              <span className="font-serif font-normal italic text-accent">
                fréquentes
              </span>
            </h2>
            <p className="mt-4 max-w-[36ch] text-sm leading-[1.65] text-text-body sm:text-base">
              L’essentiel pour savoir comment démarrer sereinement avant de
              m’écrire sur WhatsApp.
            </p>
          </Reveal>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <Reveal delay={0.08}>
            <div className="border-t border-ink/15">
              {items.map((item) => (
                <details
                  key={item.id}
                  className="group border-b border-ink/15"
                >
                  <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-lg font-bold tracking-[-0.015em] text-ink transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <Plus
                      className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-45"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[60ch] pb-6 text-sm leading-[1.7] text-text-body sm:text-[0.95rem]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

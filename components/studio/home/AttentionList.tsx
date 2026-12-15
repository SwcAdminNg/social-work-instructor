"use client";

import Link from "next/link";
import { ChevronRight, CircleCheckBig, type LucideIcon } from "lucide-react";
import { cn, toneClasses } from "@/components/ui/primitives";
import type { Tone } from "@/lib/studio/labels";
import { SectionHead } from "./SectionHead";

export type AttentionItem = {
  key: string;
  tone: Tone;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description?: string;
  meta?: React.ReactNode;
  href: string;
  cta: string;
};

/** "Needs your attention": the few things worth doing next, most urgent first. */
export function AttentionList({
  items,
  total,
  inboxHref,
  emptyHint,
}: {
  items: AttentionItem[];
  total: number;
  inboxHref?: string;
  emptyHint?: string;
}) {
  return (
    <section aria-labelledby="home-attention" className="flex flex-col gap-3">
      <SectionHead
        id="home-attention"
        title="Needs your attention"
        href={inboxHref && total > items.length ? inboxHref : undefined}
        linkLabel={`View all ${total}`}
      />
      {items.length === 0 ? (
        <div className="lms-milk flex items-center gap-4 px-5 py-6 sm:px-6">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-[14px] bg-card text-accent shadow-[inset_0_0_0_1px_var(--sw-line)] dark:bg-white/[0.06]">
            <CircleCheckBig className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-[1rem] font-semibold text-ink">You&apos;re all caught up</p>
            <p className="m-0 mt-0.5 text-sm text-ink-2">{emptyHint ?? "Nothing is waiting on you right now."}</p>
          </div>
        </div>
      ) : (
        <ul className="lms-group m-0 list-none p-0">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key} className="border-t border-line first:border-t-0">
                <Link
                  href={item.href}
                  className="group flex items-center gap-4 px-4 py-4 text-inherit no-underline transition-colors hover:bg-[color-mix(in_srgb,var(--sw-ink)_3.5%,transparent)] sm:px-5"
                >
                  <span className={cn("grid h-10 w-10 flex-none place-items-center rounded-[11px] ring-1 ring-inset", toneClasses(item.tone))}>
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "flex flex-wrap items-center gap-x-1.5 text-[0.78rem] font-medium",
                        item.tone === "warning"
                          ? "text-amber-700 dark:text-amber-300"
                          : item.tone === "danger"
                            ? "text-rose-600 dark:text-rose-300"
                            : "text-ink-3",
                      )}
                    >
                      {item.eyebrow}
                      {item.meta && <span className="text-ink-3">· {item.meta}</span>}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[0.95rem] leading-snug font-semibold text-ink">{item.title}</span>
                    {item.description && <span className="mt-0.5 line-clamp-2 text-[0.84rem] leading-snug text-ink-2">{item.description}</span>}
                  </span>
                  <span className="flex flex-none items-center gap-0.5 text-[0.88rem] font-semibold text-accent">
                    <span className="hidden sm:inline">{item.cta}</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

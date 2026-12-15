import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Section title on the home screen, with an optional "see all" link. */
export function SectionHead({ id, title, href, linkLabel }: { id?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <h2 id={id} className="m-0 text-[1.2rem] font-bold tracking-[-0.02em] text-ink sm:text-[1.3rem]">
        {title}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex min-h-11 flex-none items-center gap-0.5 text-[0.9rem] font-medium text-accent no-underline hover:underline"
        >
          {linkLabel}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

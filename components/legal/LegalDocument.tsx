import type { ReactNode } from "react";
import type { LegalDoc } from "@/lib/legal/types";
import { LegalBlocks } from "./LegalBlocks";
import { LegalBody, LegalSection } from "./LegalLayout";

/**
 * A legal document with its table of contents. `children` holds any
 * LegalSection published on the same page but outside the document, listed in
 * the contents through `extraSections`.
 */
export function LegalDocument({
  doc,
  extraSections = [],
  children,
}: {
  doc: LegalDoc;
  extraSections?: { id: string; title: string }[];
  children?: ReactNode;
}) {
  const single = doc.parts.length === 1;
  // Schedules are short, so the contents list only their titles.
  const contents = doc.parts.flatMap((part) =>
    part.label ? [{ id: part.id, title: `${part.label}: ${part.title}` }] : part.sections
  );
  return (
    <LegalBody sections={[...contents, ...extraSections]}>
      {doc.parts.map((part) =>
        single ? (
          <div key={part.id}>
            {part.intro.length > 0 && (
              <div className="mb-10 flex flex-col gap-4 border-l-4 border-swc-gold pl-5 text-[1.0625rem] font-medium leading-[1.65] text-swc-ink">
                <LegalBlocks blocks={part.intro} />
              </div>
            )}
            {part.sections.map((s) => (
              <LegalSection key={s.id} id={s.id} title={s.title}>
                <LegalBlocks blocks={s.blocks} />
              </LegalSection>
            ))}
          </div>
        ) : (
          <section
            key={part.id}
            id={part.id}
            aria-labelledby={`${part.id}-title`}
            className="scroll-mt-28 border-t-2 border-swc-gold pb-14 pt-10 first:border-t-0 first:pt-0 last:pb-0"
          >
            {part.label && <p className="swc-eyebrow">{part.label}</p>}
            <h2 id={`${part.id}-title`} className="swc-h3 mt-1 text-swc-ink">
              {part.title}
            </h2>
            {part.intro.length > 0 && (
              <div className="mt-5 flex flex-col gap-4 text-[1rem] leading-[1.7] text-swc-ink-2">
                <LegalBlocks blocks={part.intro} />
              </div>
            )}
            {part.sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-9 scroll-mt-28">
                <h3 id={`${s.id}-title`} className="swc-h4 text-swc-ink">
                  {s.title}
                </h3>
                <div className="mt-3 flex flex-col gap-4 text-[1rem] leading-[1.7] text-swc-ink-2">
                  <LegalBlocks blocks={s.blocks} />
                </div>
              </section>
            ))}
          </section>
        )
      )}
      {children}
    </LegalBody>
  );
}

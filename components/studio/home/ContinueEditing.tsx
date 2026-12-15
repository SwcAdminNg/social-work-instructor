"use client";

import Link from "next/link";
import { PencilLine } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { LifecycleBadge, VersionBadge } from "@/components/studio/StatusBadges";
import { CourseCover } from "@/components/studio/courses/CourseCover";
import { courseLifecycle, revisionPill, type OpenRevisionInfo } from "@/components/studio/courses/courseStatus";
import { CATEGORY_LABELS, LEVEL_LABELS, formatMinutes } from "@/lib/studio/labels";
import type { ManagedCourse } from "@/lib/studio/types";
import { SectionHead } from "./SectionHead";

export function ContinueEditing({
  courses,
  revisions,
  governanceEnabled,
  total,
}: {
  courses: ManagedCourse[];
  revisions: Record<string, OpenRevisionInfo>;
  governanceEnabled: boolean;
  total: number;
}) {
  if (!courses.length) return null;
  return (
    <section aria-labelledby="home-continue" className="flex flex-col gap-3">
      <SectionHead
        id="home-continue"
        title="Continue editing"
        href="/dashboard/courses"
        linkLabel={total > courses.length ? `All ${total} courses` : "All courses"}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {courses.map((course) => {
          const lifecycle = courseLifecycle(course, governanceEnabled);
          const rev = revisions[course.id];
          const pill = governanceEnabled ? revisionPill(rev?.status, lifecycle) : null;
          const tab = rev?.status === "RETURNED_FOR_REVISION" ? "review" : "curriculum";
          const meta = [course.category && CATEGORY_LABELS[course.category], course.level && LEVEL_LABELS[course.level]]
            .filter(Boolean)
            .join(" · ");
          const duration = formatMinutes(course.estimated_total_minutes);
          return (
            <Link
              key={course.id}
              href={`/dashboard/courses/${course.id}?tab=${tab}`}
              className="lms-milk lms-milk-hover group flex flex-col p-2.5 text-inherit no-underline"
            >
              <CourseCover
                title={course.title}
                seed={course.id}
                thumbnailUrl={course.thumbnail_url}
                category={course.category}
                className="lms-art aspect-[16/9] w-full"
              >
                <span className="absolute bottom-3 right-3 inline-flex translate-y-1 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-800 opacity-0 shadow-sm transition group-hover:translate-y-0 group-hover:opacity-100 dark:bg-ink-surface/95 dark:text-white">
                  <PencilLine className="h-3.5 w-3.5" /> Edit
                </span>
              </CourseCover>
              <div className="flex flex-1 flex-col gap-2.5 px-2 pb-2 pt-3.5">
                <div className="min-w-0">
                  {meta && <p className="truncate text-xs font-medium text-ink-3">{meta}</p>}
                  <p className="mt-0.5 line-clamp-2 font-display text-[1.02rem] font-bold leading-snug tracking-[-0.015em] text-ink">
                    {course.title || "Untitled course"}
                  </p>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-1.5">
                  <LifecycleBadge lifecycle={lifecycle} size="xs" />
                  <VersionBadge label={course.current_version_label} size="xs" />
                  {pill && (
                    <Badge tone={pill.tone} size="xs">
                      {pill.label}
                    </Badge>
                  )}
                  {duration && <span className="ml-auto text-xs text-ink-3">{duration}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

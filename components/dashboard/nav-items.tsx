import type { LucideIcon } from "lucide-react";
import type { AccessCapabilities, UserAccess } from "@/components/dashboard/instructor/types";
import {
  Bell,
  BookOpenCheck,
  ClipboardCheck,
  FileCheck2,
  Globe,
  LayoutDashboard,
  Settings,
  UsersRound,
} from "lucide-react";
import type { BadgeCounts } from "./BadgeCounts";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  requiredCapability?: keyof AccessCapabilities;
  /** Which live count, if any, sits beside the label. */
  badge?: keyof BadgeCounts;
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

export const dashboardNavGroups: NavGroup[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    ],
  },
  {
    label: "Workspace",
    items: [
      {
        label: "My Courses",
        href: "/dashboard/courses",
        icon: BookOpenCheck,
        requiredCapability: "can_edit_content",
      },
      {
        label: "Assessments",
        href: "/dashboard/assessments",
        icon: ClipboardCheck,
        requiredCapability: "can_mark_essays",
      },
      {
        label: "Approval Centre",
        href: "/dashboard/approval-centre",
        icon: FileCheck2,
        requiredCapability: "can_access_approval_centre",
      },
      {
        label: "Community",
        href: "/dashboard/community",
        icon: UsersRound,
        badge: "community",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
      { label: "Back to Website", href: "/", icon: Globe },
    ],
  },
];

export const dashboardNavItems = dashboardNavGroups.flatMap(
  (group) => group.items,
);

/** The destinations kept one tap away on small screens; "More" opens the rest. */
export const dashboardTabs: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Courses", href: "/dashboard/courses", icon: BookOpenCheck, requiredCapability: "can_edit_content" },
  { label: "Marking", href: "/dashboard/assessments", icon: ClipboardCheck, requiredCapability: "can_mark_essays" },
  { label: "Approvals", href: "/dashboard/approval-centre", icon: FileCheck2, requiredCapability: "can_access_approval_centre" },
];

/** Hides entries the signed-in user has no capability for. Unknown access shows everything. */
export function canShowNavItem(item: NavItem, access?: UserAccess | null) {
  const capabilities = access?.capabilities;
  if (!item.requiredCapability || !capabilities) return true;
  return Boolean(capabilities[item.requiredCapability]);
}

export function isNavItemActive(pathname: string, href: string) {
  if (href === "/dashboard" || href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Titles for nested routes that aren't nav entries (most specific first). */
const NESTED_TITLES: [RegExp, string][] = [
  [/^\/dashboard\/courses\/new\/?$/, "New course"],
  [/^\/dashboard\/courses\/[^/]+/, "Course editor"],
  [/^\/dashboard\/approval-centre\/revisions\/[^/]+/, "Review"],
  [/^\/dashboard\/approval-centre\/marks\/[^/]+/, "Essay mark"],
  [/^\/dashboard\/assessments\/[^/]+/, "Marking"],
];

export function getPageTitle(pathname: string): string {
  const exact = dashboardNavItems.find((item) => item.href === pathname);
  if (exact) return exact.label;

  const special = NESTED_TITLES.find(([re]) => re.test(pathname));
  if (special) return special[1];

  const nested = dashboardNavItems
    .filter(
      (item) => item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  return nested?.label ?? "Dashboard";
}

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/problems", label: "Problems" },
  { href: "/sessions", label: "Sessions" },
] as const;

/** True when `pathname` is this item's page or below it: /problems/new belongs to /problems. */
export function isCurrentSection(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

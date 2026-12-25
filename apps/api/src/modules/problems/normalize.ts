// Decides when two entries are the same problem (spec PROB-2).

/** Sites where the path alone names the problem, so everything after "?" is noise. */
const PATH_ONLY_SITES = new Set([
  "leetcode.com",
  "neetcode.io",
  "hackerrank.com",
  "geeksforgeeks.org",
  "codeforces.com",
  "codechef.com",
]);

/** Added by newsletters, ads and share buttons; never part of a problem's identity. */
const TRACKING_PARAM = /^(utm_.*|ref|fbclid|gclid)$/;

/** One form for every variant of a link, so the same problem always gives the same text. */
export function normalizeUrl(url: string): string {
  const { host, pathname, searchParams } = new URL(url); // `new URL` already lowercases the host
  const site = host.replace(/^www\./, "");

  // LeetCode has many pages per problem: /description, /editorial, /submissions/123…
  const leetCodeProblem = /^\/problems\/[^/]+/.exec(pathname)?.[0];
  if (site === "leetcode.com" && leetCodeProblem) return `https://${site}${leetCodeProblem}`;

  const path = pathname
    .replace(/\/+$/, "")
    .replace(/\/(description|solutions)$/, "")
    .replace(/\/+$/, "");
  if (PATH_ONLY_SITES.has(site)) return `https://${site}${path}`;

  // Elsewhere the query can be what names the problem: /problem.aspx?num=1000
  const params = [...searchParams].filter(([name]) => !TRACKING_PARAM.test(name));
  const query = new URLSearchParams(params);
  query.sort(); // ?a=1&b=2 and ?b=2&a=1 are the same page
  return `https://${site}${path}${params.length > 0 ? `?${query.toString()}` : ""}`;
}

export function normalizeTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}

export type PublicPage = "privacy" | "support" | "terms";

export function publicPageFromPath(pathname: string): PublicPage | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/privacy") return "privacy";
  if (path === "/support") return "support";
  if (path === "/terms") return "terms";
  return null;
}

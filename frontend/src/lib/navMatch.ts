/** Route matching for the navigation: which page and which section you are on. */

type Linkish = { href: string; also?: string[] };

const under = (pathname: string, href: string) => {
  const base = href.replace(/\/$/, '');
  return pathname === base || pathname.startsWith(`${base}/`);
};

/** Whether `pathname` is on this link (or one of its sub-routes). */
export const onLink = (pathname: string, link: Linkish) => [link.href, ...(link.also ?? [])].some(h => under(pathname, h));

/** Whether `pathname` is anywhere in this section. */
export const inGroup = (pathname: string, g: { href: string; links?: Linkish[] }) =>
  g.links ? g.links.some(l => onLink(pathname, l)) : onLink(pathname, { href: g.href });

/** The section to highlight: a section of its own wins over a menu that also lists it. */
export function activeGroup<G extends { key: string; href: string; links?: Linkish[] }>(pathname: string, groups: G[]): G['key'] | null {
  return (groups.find(g => !g.links && inGroup(pathname, g)) ?? groups.find(g => inGroup(pathname, g)))?.key ?? null;
}

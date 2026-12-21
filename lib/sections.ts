/**
 * The home page is a single document, but every one of its sections is also
 * reachable at a clean path of its own. `path` is what the address bar shows
 * while the home page renders underneath it — see the `rewrites` entry in
 * next.config.ts, which serves `/` for each of these paths.
 */
export const SECTION_ROUTES = [
  { id: 'top', path: '/' },
  { id: 'services', path: '/services' },
  { id: 'work', path: '/work' },
  { id: 'process', path: '/process' },
  { id: 'stack', path: '/stack' },
  { id: 'faq', path: '/faq' },
  { id: 'contact', path: '/planner' },
] as const;

/** Every section path except the home page itself, i.e. the paths that need a rewrite. */
export const SECTION_PATHS = SECTION_ROUTES.filter((route) => route.path !== '/').map((route) => route.path);

/** The path that `id` should own, e.g. `services` -> `/services`. */
export function pathForSection(id: string) {
  return SECTION_ROUTES.find((route) => route.id === id)?.path;
}

/** The section that `pathname` stands for, e.g. `/services` -> `services`. */
export function sectionForPath(pathname: string) {
  return SECTION_ROUTES.find((route) => route.path === pathname)?.id;
}

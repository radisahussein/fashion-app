/**
 * The destination a path belongs to, out of `hrefs`: the one it equals or sits under. Anything
 * else, such as /statistics in the tab bar, counts as Home.
 */
export function activeHref(pathname: string, hrefs: string[]): string {
  return hrefs.find((href) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`))) ?? "/"
}

/** New and edit pages, where the form's own buttons end the screen instead of the tab bar. */
export function isFormRoute(pathname: string): boolean {
  return /\/(new|edit)$/.test(pathname)
}

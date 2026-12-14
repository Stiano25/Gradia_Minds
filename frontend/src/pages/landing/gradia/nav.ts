export interface NavItem {
  key: string
  label: string
  /** In-app route. */
  to?: string
  /** External link (mailto). */
  href?: string
}

export const CONTACT_EMAIL = 'info@gradiaminds.co.ke'

// Pricing was removed from the nav and the phone menu pending the owner's answer.
// It is a one-line re-add: { key: 'pricing', label: 'Pricing' } (the icon already exists in careers.ts).
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home', to: '/' },
  { key: 'about', label: 'About', to: '/about' },
  { key: 'blog', label: 'Blog', to: '/blog' },
  { key: 'contacts', label: 'Contacts', href: `mailto:${CONTACT_EMAIL}` },
  { key: 'privacy', label: 'Privacy', to: '/privacy' },
]

/** Index of the nav item for the current route (a blog post counts as Blog). */
export function currentIndex(pathname: string): number {
  const i = NAV_ITEMS.findIndex((n) =>
    n.to === '/' ? pathname === '/' : n.to ? pathname === n.to || pathname.startsWith(n.to + '/') : false,
  )
  return i < 0 ? 0 : i
}

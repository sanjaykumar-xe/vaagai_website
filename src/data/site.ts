// Central, editable store settings.
export const SITE = {
  name: 'Vaagai Metals Traders',
  instagramUrl: 'https://www.instagram.com/vaagai_metals_traders/',
  whatsappUrl: 'https://wa.me/919489868596' as string | null,
  phone: '9489868596' as string | null,
  phoneHref: 'tel:+919489868596' as string | null,
  address: '1/24, West Car Street, Old Bombay Stores Building, Shengottai – 627809' as string | null,
  logoSrc: '/brand/vaagai-logo-header.png',
}

export const NAV = [
  { id: 'home', key: 'nav.home' },
  { id: 'shop', key: 'nav.shop' },
  { id: 'categories', key: 'nav.categories' },
  { id: 'about', key: 'nav.about' },
  { id: 'contact', key: 'nav.contact' },
] as const

export const POLICY_LINKS = ['footer.privacy', 'footer.terms', 'footer.shipping', 'footer.returns'] as const

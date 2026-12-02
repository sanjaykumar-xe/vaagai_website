// Central, editable store settings.
// WhatsApp Click-to-Chat number in international format without '+' (e.g. 919489868596).
export const WHATSAPP_BUSINESS_NUMBER = '919489868596'

export const SITE = {
  name: 'Vaagai Metals Traders',
  instagramUrl: 'https://www.instagram.com/vaagai_metals_traders/',
  whatsappUrl: (WHATSAPP_BUSINESS_NUMBER
    ? `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`
    : null) as string | null,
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

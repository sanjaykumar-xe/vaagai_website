import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ShoppingBag, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { NAV } from '../../data/site'
import { useLang } from '../../i18n/LanguageContext'
import { useQuoteCart } from '../../context/QuoteCartContext'
import LanguageSwitcher from '../common/LanguageSwitcher'
import LogoImage from '../common/LogoImage'

export default function MobileMenu({
  open,
  onClose,
  active,
  onSelectNav,
}: {
  open: boolean
  onClose: () => void
  active: string
  onSelectNav: (id: string) => void
}) {
  const { t } = useLang()
  const { totalUnits } = useQuoteCart()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-wine/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.nav
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 0.2, ease: [0.32, 0, 0.67, 0] as const } }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed right-0 top-0 flex h-[100dvh] w-[86%] max-w-sm flex-col bg-white text-charcoal shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-sand px-4 py-3">
              <LogoImage className="h-9 sm:h-10" />
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={t('a11y.close')}
                className="grid h-11 w-11 place-items-center rounded-control text-charcoal hover:bg-champagne/30"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>

            <ul className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-1">
              {NAV.map((n) => {
                const href = n.id === 'shop' ? '/shop' : n.id === 'home' ? '/' : `/#${n.id}`
                const isActive = active === n.id
                return (
                  <li key={n.id}>
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault()
                        onClose()
                        onSelectNav(n.id)
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[3rem] items-center rounded-control px-4 py-3 text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-burgundy text-white'
                          : 'text-charcoal hover:bg-champagne/30 hover:text-burgundy'
                      }`}
                    >
                      {t(n.key)}
                    </a>
                  </li>
                )
              })}
              <li>
                <Link
                  to="/quote"
                  onClick={onClose}
                  className="flex min-h-[3rem] items-center justify-between rounded-control px-4 py-3 text-base font-medium text-charcoal hover:bg-champagne/30 hover:text-burgundy transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShoppingBag className="h-5 w-5 text-burgundy" aria-hidden="true" />
                    <span>{t('quote.title')}</span>
                  </span>
                  {totalUnits > 0 && (
                    <span className="rounded-full bg-burgundy px-2.5 py-0.5 text-xs font-semibold text-white">
                      {totalUnits}
                    </span>
                  )}
                </Link>
              </li>
            </ul>

            <div className="shrink-0 border-t border-sand bg-ivory/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                {t('a11y.language')}
              </p>
              <LanguageSwitcher id="mobile" />
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

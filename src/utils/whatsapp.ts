import { WHATSAPP_BUSINESS_NUMBER } from '../data/site'
import type { RevalidatedQuoteLine } from '../services/storefront'
import type { StorefrontProduct, StorefrontVariant } from '../types/storefront'

export type WhatsAppLang = 'en' | 'ta'

/**
 * Builds a WhatsApp Click-to-Chat URL using the centralized business number
 * and proper `encodeURIComponent()` message encoding.
 */
export function buildWhatsAppUrl(message: string): string | null {
  const digits = WHATSAPP_BUSINESS_NUMBER.replace(/\D/g, '')
  if (!digits) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/**
 * Resolves the publicly accessible URL for a product detail page.
 */
export function getProductPublicUrl(slug?: string | null): string {
  const safeSlug = slug?.trim()
  const path = safeSlug ? `/products/${encodeURIComponent(safeSlug)}` : '/shop'
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`
  }
  return path
}

/**
 * Resolves the localized product name with safe fallback.
 */
function resolveProductName(product: StorefrontProduct, lang: WhatsAppLang): string {
  if (lang === 'ta' && product.name_ta?.trim()) {
    return product.name_ta.trim()
  }
  return product.name_en?.trim() || product.name_ta?.trim() || 'Product'
}

/**
 * Resolves the localized variant name if applicable.
 */
function resolveVariantName(
  product: StorefrontProduct,
  variant: StorefrontVariant | null | undefined,
  lang: WhatsAppLang,
): string | null {
  if (!variant || product.pricing_type !== 'variant') return null
  if (lang === 'ta' && variant.variant_name_ta?.trim()) {
    return variant.variant_name_ta.trim()
  }
  return variant.variant_name_en?.trim() || variant.variant_name_ta?.trim() || null
}

export interface SingleProductWhatsAppOptions {
  product: StorefrontProduct
  variant?: StorefrontVariant | null
  quantity?: number
  lang: WhatsAppLang
  mode: 'buy_now' | 'enquire'
  imageUrl?: string | null
}

/**
 * Builds the formatted enquiry/order message for a single product.
 */
export function buildSingleProductWhatsAppMessage({
  product,
  variant = null,
  quantity = 1,
  lang,
  mode,
  imageUrl,
}: SingleProductWhatsAppOptions): string {
  const safeQty = Math.min(999, Math.max(1, Math.floor(quantity || 1)))
  const productName = resolveProductName(product, lang)
  const variantName = resolveVariantName(product, variant, lang)
  const displayName = variantName ? `${productName} (${variantName})` : productName
  const productId = variant?.variant_sku?.trim() || product.sku?.trim() || product.id
  const productUrl = getProductPublicUrl(product.slug)
  const resolvedImageUrl =
    imageUrl?.trim() ||
    product.primary_image?.public_url?.trim() ||
    product.images?.[0]?.public_url?.trim() ||
    ''

  let lines: string[]

  if (lang === 'ta') {
    if (mode === 'buy_now') {
      lines = [
        'வணக்கம் வாகை மெட்டல்ஸ் டிரேடர்ஸ்,',
        '',
        'நான் பின்வரும் பொருளை ஆர்டர் செய்ய விரும்புகிறேன்:',
        '',
        `பொருளின் பெயர்: ${displayName}`,
        `பொருள் எண் (ID): ${productId}`,
        `அளவு: ${safeQty}`,
        `பொருள் இணைப்பு: ${productUrl}`,
        ...(resolvedImageUrl ? [`படம்: ${resolvedImageUrl}`] : []),
        '',
        'விலை, கையிருப்பு மற்றும் டெலிவரி விவரங்களைப் பகிரவும்.',
        '',
        'நன்றி!',
      ]
    } else {
      lines = [
        'வணக்கம் வாகை மெட்டல்ஸ் டிரேடர்ஸ்,',
        '',
        'பின்வரும் பொருளைப் பற்றி விசாரிக்க விரும்புகிறேன்:',
        '',
        `பொருளின் பெயர்: ${displayName}`,
        `பொருள் எண் (ID): ${productId}`,
        `பொருள் இணைப்பு: ${productUrl}`,
        ...(resolvedImageUrl ? [`படம்: ${resolvedImageUrl}`] : []),
        '',
        'விலை மற்றும் கையிருப்பு விவரங்களைப் பகிரவும்.',
        '',
        'நன்றி!',
      ]
    }
  } else if (mode === 'buy_now') {
    lines = [
      'Hello Vaagai Metals Traders,',
      '',
      'I am interested in ordering the following product:',
      '',
      `Product Name: ${displayName}`,
      `Product ID: ${productId}`,
      `Quantity: ${safeQty}`,
      `Product Link: ${productUrl}`,
      ...(resolvedImageUrl ? [`Image Reference: ${resolvedImageUrl}`] : []),
      '',
      'Please share the price, availability and delivery details.',
      '',
      'Thank you!',
    ]
  } else {
    lines = [
      'Hello Vaagai Metals Traders,',
      '',
      'I would like to enquire about the following product:',
      '',
      `Product Name: ${displayName}`,
      `Product ID: ${productId}`,
      `Product Link: ${productUrl}`,
      ...(resolvedImageUrl ? [`Image Reference: ${resolvedImageUrl}`] : []),
      '',
      'Please share the price, availability and delivery details.',
      '',
      'Thank you!',
    ]
  }

  return lines.join('\n')
}

/**
 * Generates a pre-filled WhatsApp Click-to-Chat URL for a single product
 * (either "Buy Now" on the product detail page or "Enquire on WhatsApp" on a card).
 */
export function buildSingleProductWhatsAppUrl(
  options: SingleProductWhatsAppOptions,
): string | null {
  return buildWhatsAppUrl(buildSingleProductWhatsAppMessage(options))
}

export interface CartWhatsAppOptions {
  lines: RevalidatedQuoteLine[]
  lang: WhatsAppLang
  customerName?: string
  customerLocation?: string
}

/**
 * Builds the formatted WhatsApp enquiry message for all items in the guest quote cart.
 */
export function buildCartWhatsAppMessage({
  lines,
  lang,
  customerName,
  customerLocation,
}: CartWhatsAppOptions): string | null {
  if (!lines || lines.length === 0) return null

  const trimmedName = customerName?.trim()
  const trimmedLocation = customerLocation?.trim()

  const itemBlocks = lines.map(({ cartItem, product, variant }, idx) => {
    const num = idx + 1
    const productName = resolveProductName(product, lang)
    const variantName = resolveVariantName(product, variant, lang)
    const displayName = variantName ? `${productName} (${variantName})` : productName
    const productId = variant?.variant_sku?.trim() || product.sku?.trim() || product.id
    const productUrl = getProductPublicUrl(product.slug)
    const imageUrl =
      product.primary_image?.public_url?.trim() ||
      product.images?.[0]?.public_url?.trim() ||
      ''

    if (lang === 'ta') {
      return [
        `${num}. பொருள்: ${displayName}`,
        `   பொருள் எண் (ID): ${productId}`,
        `   அளவு: ${cartItem.quantity}`,
        `   இணைப்பு: ${productUrl}`,
        ...(imageUrl ? [`   படம்: ${imageUrl}`] : []),
      ].join('\n')
    }

    return [
      `${num}. Product: ${displayName}`,
      `   Product ID: ${productId}`,
      `   Quantity: ${cartItem.quantity}`,
      `   Link: ${productUrl}`,
      ...(imageUrl ? [`   Image: ${imageUrl}`] : []),
    ].join('\n')
  })

  const messageLines: string[] =
    lang === 'ta'
      ? [
          'வணக்கம் வாகை மெட்டல்ஸ் டிரேடர்ஸ்,',
          '',
          'பின்வரும் பொருட்களைப் பற்றி விசாரிக்க விரும்புகிறேன்:',
          '',
          ...itemBlocks.flatMap((block, i) => (i < itemBlocks.length - 1 ? [block, ''] : [block])),
          '',
          'மேற்கோள், கையிருப்பு மற்றும் டெலிவரி கட்டணங்களைத் தெரிவிக்கவும்.',
          ...(trimmedName || trimmedLocation ? [''] : []),
          ...(trimmedName ? [`வாடிக்கையாளர் பெயர்: ${trimmedName}`] : []),
          ...(trimmedLocation ? [`ஊர் / இடம்: ${trimmedLocation}`] : []),
          '',
          'நன்றி!',
        ]
      : [
          'Hello Vaagai Metals Traders,',
          '',
          'I would like to enquire about the following products:',
          '',
          ...itemBlocks.flatMap((block, i) => (i < itemBlocks.length - 1 ? [block, ''] : [block])),
          '',
          'Please provide the quotation, availability and delivery charges.',
          ...(trimmedName || trimmedLocation ? [''] : []),
          ...(trimmedName ? [`Customer Name: ${trimmedName}`] : []),
          ...(trimmedLocation ? [`Customer Location: ${trimmedLocation}`] : []),
          '',
          'Thank you!',
        ]

  return messageLines.join('\n')
}

/**
 * Generates a pre-filled WhatsApp Click-to-Chat URL containing all items
 * currently in the guest quote cart. Returns null when the cart has no valid lines.
 */
export function buildCartWhatsAppUrl(options: CartWhatsAppOptions): string | null {
  const message = buildCartWhatsAppMessage(options)
  return message ? buildWhatsAppUrl(message) : null
}

/**
 * Opens a WhatsApp URL in a new tab/window, falling back to same-tab navigation
 * if the browser blocks popups (common on some mobile browsers).
 */
export function openWhatsAppUrl(url: string): void {
  if (typeof window === 'undefined') return
  const popup = window.open(url, '_blank', 'noopener,noreferrer')
  if (!popup) {
    window.location.href = url
  }
}

function extensionFromMime(mimeType: string): string {
  const lower = mimeType.toLowerCase()
  if (lower.includes('png')) return 'png'
  if (lower.includes('webp')) return 'webp'
  if (lower.includes('gif')) return 'gif'
  return 'jpg'
}

/**
 * Fetches an image URL (e.g. Supabase Storage public URL) with CORS enabled
 * and converts it into a browser File object suitable for `navigator.share({ files })`.
 * Returns null on CORS, network, HTTP, or timeout failures.
 */
export async function fetchImageAsFile(
  imageUrl: string,
  filenameBase = 'vaagai-product',
  timeoutMs = 6000,
): Promise<File | null> {
  if (!imageUrl || typeof fetch !== 'function' || typeof File !== 'function') {
    return null
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timerId =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null

  try {
    const response = await fetch(imageUrl, {
      mode: 'cors',
      credentials: 'omit',
      signal: controller?.signal,
    })

    if (!response.ok) return null

    const blob = await response.blob()
    if (!blob || blob.size === 0) return null

    const mimeType =
      blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg'
    const ext = extensionFromMime(mimeType)
    const safeBase =
      filenameBase
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'vaagai-product'

    return new File([blob], `${safeBase}.${ext}`, { type: mimeType })
  } catch {
    return null
  } finally {
    if (timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerId)
    }
  }
}

export type NativeShareOutcome =
  | { outcome: 'shared'; sharedFileCount: number }
  | { outcome: 'cancelled' }
  | { outcome: 'fallback_unavailable' }
  | { outcome: 'fallback_error' }

export interface ShareWithImagesOptions {
  title: string
  text: string
  images: Array<{ url: string; filenameBase: string }>
  fallbackUrl: string
}

/**
 * Checks whether the browser supports native file sharing (`navigator.canShare({ files })`
 * and `navigator.share`), fetches the actual product image(s) as File objects, and opens
 * the native mobile share sheet. Falls back to the standard WhatsApp Click-to-Chat URL
 * whenever native file sharing is unavailable or image fetching fails.
 */
export async function shareProductWithImageOrFallback({
  title,
  text,
  images,
  fallbackUrl,
}: ShareWithImagesOptions): Promise<NativeShareOutcome> {
  const canUseNativeFileShare =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'

  if (!canUseNativeFileShare || images.length === 0) {
    openWhatsAppUrl(fallbackUrl)
    return { outcome: 'fallback_unavailable' }
  }

  // Deduplicate image URLs while preserving order
  const uniqueImages: Array<{ url: string; filenameBase: string }> = []
  const seenUrls = new Set<string>()
  for (const img of images) {
    const trimmed = img.url?.trim()
    if (trimmed && !seenUrls.has(trimmed)) {
      seenUrls.add(trimmed)
      uniqueImages.push({ url: trimmed, filenameBase: img.filenameBase })
    }
  }

  if (uniqueImages.length === 0) {
    openWhatsAppUrl(fallbackUrl)
    return { outcome: 'fallback_unavailable' }
  }

  const fetchedFiles = (
    await Promise.all(
      uniqueImages.map((img) => fetchImageAsFile(img.url, img.filenameBase)),
    )
  ).filter((file): file is File => file !== null)

  if (fetchedFiles.length === 0) {
    openWhatsAppUrl(fallbackUrl)
    return { outcome: 'fallback_unavailable' }
  }

  // Check multi-file support first; gracefully degrade to primary image if multi-file is rejected
  let filesToShare: File[] = fetchedFiles
  let canShareFiles = false

  try {
    canShareFiles = navigator.canShare({ files: filesToShare })
    if (!canShareFiles && filesToShare.length > 1) {
      const singleFile = [filesToShare[0]]
      if (navigator.canShare({ files: singleFile })) {
        filesToShare = singleFile
        canShareFiles = true
      }
    }
  } catch {
    canShareFiles = false
  }

  if (!canShareFiles) {
    openWhatsAppUrl(fallbackUrl)
    return { outcome: 'fallback_unavailable' }
  }

  try {
    await navigator.share({
      title,
      text,
      files: filesToShare,
    })
    return { outcome: 'shared', sharedFileCount: filesToShare.length }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { outcome: 'cancelled' }
    }
    openWhatsAppUrl(fallbackUrl)
    return { outcome: 'fallback_error' }
  }
}

/**
 * Shares actual product image File(s) via the device's native share sheet without
 * redirecting away if native file sharing is unsupported on the current device.
 */
export async function shareProductImagesNatively({
  title,
  text,
  images,
}: Omit<ShareWithImagesOptions, 'fallbackUrl'>): Promise<NativeShareOutcome> {
  const canUseNativeFileShare =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'

  if (!canUseNativeFileShare || images.length === 0) {
    return { outcome: 'fallback_unavailable' }
  }

  const uniqueImages: Array<{ url: string; filenameBase: string }> = []
  const seenUrls = new Set<string>()
  for (const img of images) {
    const trimmed = img.url?.trim()
    if (trimmed && !seenUrls.has(trimmed)) {
      seenUrls.add(trimmed)
      uniqueImages.push({ url: trimmed, filenameBase: img.filenameBase })
    }
  }

  if (uniqueImages.length === 0) {
    return { outcome: 'fallback_unavailable' }
  }

  const fetchedFiles = (
    await Promise.all(
      uniqueImages.map((img) => fetchImageAsFile(img.url, img.filenameBase)),
    )
  ).filter((file): file is File => file !== null)

  if (fetchedFiles.length === 0) {
    return { outcome: 'fallback_unavailable' }
  }

  let filesToShare: File[] = fetchedFiles
  let canShareFiles = false

  try {
    canShareFiles = navigator.canShare({ files: filesToShare })
    if (!canShareFiles && filesToShare.length > 1) {
      const singleFile = [filesToShare[0]]
      if (navigator.canShare({ files: singleFile })) {
        filesToShare = singleFile
        canShareFiles = true
      }
    }
  } catch {
    canShareFiles = false
  }

  if (!canShareFiles) {
    return { outcome: 'fallback_unavailable' }
  }

  try {
    await navigator.share({
      title,
      text,
      files: filesToShare,
    })
    return { outcome: 'shared', sharedFileCount: filesToShare.length }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { outcome: 'cancelled' }
    }
    return { outcome: 'fallback_error' }
  }
}

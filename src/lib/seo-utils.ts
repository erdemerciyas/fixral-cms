/**
 * Merkezi SEO yardımcı modülü
 * Tüm hreflang, canonical ve OG metadata üretimi buradan yapılır.
 *
 * Site iki dilli: Türkçe (/tr, varsayılan) ve İngilizce (/en). Haberler
 * bölümü Türkçede /tr/haberler, İngilizcede /en/news adresindedir.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://www.fixral.com'
).replace(/\/$/, '');

export const SEO_LOCALES = ['tr', 'en'] as const;
export type SeoLocale = (typeof SEO_LOCALES)[number];
export const DEFAULT_SEO_LOCALE: SeoLocale = 'tr';

export const toSeoLocale = (lang?: string | null): SeoLocale => (lang === 'en' ? 'en' : 'tr');

/** Open Graph locale değeri */
export const ogLocale = (lang?: string | null) => (toSeoLocale(lang) === 'en' ? 'en_US' : 'tr_TR');
/** Diğer dilin OG locale değeri (og:locale:alternate) */
export const ogAlternateLocale = (lang?: string | null) => (toSeoLocale(lang) === 'en' ? 'tr_TR' : 'en_US');

/**
 * Dilsiz alt yolu ('' | '/services/x' | '/haberler/slug') verilen dile göre
 * tam yola çevirir. Haber bölümünün adı dile göre değişir.
 */
export function localePath(lang: string | null | undefined, sub = ''): string {
  const L = toSeoLocale(lang);
  const clean = sub === '/' ? '' : sub;
  const mapped = L === 'en'
    ? clean.replace(/^\/haberler(?=\/|$)/, '/news')
    : clean.replace(/^\/news(?=\/|$)/, '/haberler');
  return `/${L}${mapped}`;
}

/** '/tr/haberler/x' → { lang: 'tr', sub: '/haberler/x' }; dil öneki yoksa Türkçe kabul edilir */
export function splitLocalePath(path: string): { lang: SeoLocale; sub: string } {
  const m = path.match(/^\/(tr|en)(?=\/|$)(.*)$/);
  if (m) return { lang: m[1] as SeoLocale, sub: m[2] };
  return { lang: DEFAULT_SEO_LOCALE, sub: path === '/' ? '' : path };
}

export interface AlternatesOptions {
  /** İçeriğin gerçekten bulunduğu diller (ör. İngilizcesi girilmemiş haber: ['tr']). Varsayılan: hepsi */
  available?: readonly string[];
}

/**
 * Verilen yol için alternates (canonical + hreflang) bloğu üretir.
 * `path` dil önekli ('/tr/services') ya da dilsiz ('/services') olabilir;
 * `lang` verilirse canonical o dilin adresidir. İçeriğin o dilde karşılığı
 * yoksa canonical Türkçe sürümü gösterir ve hreflang yalnızca var olan
 * dilleri listeler. Next.js Metadata API formatında döner.
 */
export function generateAlternates(path: string, lang?: string | null, options: AlternatesOptions = {}) {
  const parsed = splitLocalePath(path);
  const L = lang ? toSeoLocale(lang) : parsed.lang;
  const available = SEO_LOCALES.filter((l) => !options.available || options.available.includes(l));
  const has = (l: SeoLocale) => available.includes(l);
  const url = (l: SeoLocale) => `${SITE_URL}${localePath(l, parsed.sub)}`;
  const fallback: SeoLocale = has(DEFAULT_SEO_LOCALE) ? DEFAULT_SEO_LOCALE : available[0] ?? DEFAULT_SEO_LOCALE;

  const languages: Record<string, string> = {};
  for (const l of available) languages[l] = url(l);
  languages['x-default'] = url(fallback);

  return {
    canonical: url(has(L) ? L : fallback),
    languages,
  };
}

/**
 * Standart OG image dizisi döndürür.
 * Sayfaya özel resim yoksa /og-image.jpg fallback kullanılır.
 */
export function generateOgImages(imageUrl?: string, alt?: string) {
  return [
    {
      url: imageUrl || `${SITE_URL}/og-image.jpg`,
      width: 1200,
      height: 630,
      alt: alt || 'Fixral',
    },
  ];
}

/** Haber yazısı alternates bloğu */
export function getBlogAlternates(slug: string, lang?: string | null, options?: AlternatesOptions) {
  return generateAlternates(`/haberler/${slug}`, lang ?? DEFAULT_SEO_LOCALE, options);
}

/** Portfolyo projesi alternates bloğu */
export function getPortfolioAlternates(slug: string, lang?: string | null, options?: AlternatesOptions) {
  return generateAlternates(`/portfolio/${slug}`, lang ?? DEFAULT_SEO_LOCALE, options);
}

/** JSON-LD inLanguage değeri */
export const inLanguage = (lang?: string | null) => (toSeoLocale(lang) === 'en' ? 'en' : 'tr-TR');

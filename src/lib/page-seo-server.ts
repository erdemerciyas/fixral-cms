/**
 * Sayfa ayarlarından (panel → Sayfalar) dile göre SEO alanlarını okur.
 * Veritabanı yoksa ya da kayıt bulunamazsa boş döner; sayfa çeviri metnine düşer.
 */
import { cache } from 'react';
import { prisma, hasDatabaseUrl } from './prisma';
import { pageSeo, type PageLocale } from './page-i18n';
import type { Metadata } from 'next';
import { generateAlternates, generateOgImages, ogAlternateLocale, ogLocale, toSeoLocale } from './seo-utils';

const getPageRow = cache(async (pageId: string) => {
  if (!hasDatabaseUrl()) return null;
  try {
    return await prisma.pageSettingRow.findUnique({ where: { pageId } });
  } catch {
    return null;
  }
});

export async function getPageSeoFor(pageId: string, L: PageLocale) {
  return pageSeo(await getPageRow(pageId), L);
}

/** Varsayılan Türkçe başlıklar ("Hizmetler" vb.) meta başlık olarak kullanılmaz; yalnız özel metin */
export const GENERIC_PAGE_TITLES = [
  'Ana Sayfa', 'Anasayfa', 'Hizmetler', 'Hizmetlerimiz', 'Sunduğumuz Hizmetler', 'Yazılımlar', 'Projeler', 'Portfolyo',
  'Haberler', 'Videolar', 'İletişim', 'FX 3D', 'Home', 'Services', 'Software', 'Projects', 'News', 'Videos', 'Contact',
];


/**
 * Liste/statik sayfa metadata'sı: panel → Sayfalar'daki dil alanları
 * (özel başlık, açıklama, anahtar kelimeler) varsayılan çeviri metninin üstüne
 * yazılır; canonical + hreflang (tr, en, x-default) ve dile göre OG eklenir.
 */
export async function pageMetadata(o: {
  pageId: string;
  lang: string;
  /** Dilsiz yol: '/portfolio', '/haberler', '' (anasayfa) */
  path: string;
  title: string;
  description: string;
  image?: string;
  /** Başlığa ' | Fixral' eklenmesin (çeviri metni zaten marka içeriyorsa) */
  rawTitle?: boolean;
}): Promise<Metadata> {
  const L = toSeoLocale(o.lang);
  const seo = await getPageSeoFor(o.pageId, L);
  const base = seo.title && !GENERIC_PAGE_TITLES.includes(seo.title) ? seo.title : o.title;
  const title = o.rawTitle && base === o.title ? base : `${base} | Fixral`;
  const description = seo.description || o.description;
  const alternates = generateAlternates(o.path, L);
  return {
    title,
    description,
    ...(seo.keywords.length ? { keywords: seo.keywords } : {}),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      type: 'website',
      locale: ogLocale(L),
      alternateLocale: [ogAlternateLocale(L)],
      images: generateOgImages(o.image, title),
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

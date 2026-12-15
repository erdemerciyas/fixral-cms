import HomeTemplate from '@/templates/HomeTemplate';
import SiteSettings from '@/models/SiteSettings';
import type { Metadata } from 'next';
import { generateAlternates, generateOgImages, ogAlternateLocale, ogLocale, toSeoLocale } from '@/lib/seo-utils';
import { seoDefaults } from '@/models/_factory';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const L = toSeoLocale((await params).lang);
  const enDefaults = seoDefaults.seoConfig.en;

  let title = L === 'en' ? `${seoDefaults.siteName}${enDefaults.metaTitleSuffix}` : 'Fixral CMS';
  let description = L === 'en' ? enDefaults.globalMetaDescription : '';
  let keywords: string[] = L === 'en' ? [...enDefaults.globalKeywords] : [];

  try {
    const siteSettings = await SiteSettings.getSiteSettings();
    const seoConfig = siteSettings.seoConfig || {};
    if (L === 'en') {
      // Panel → SEO → İngilizce (boş alanlar önerilen İngilizce içerikle dolar)
      const en = (seoConfig.en || {}) as { metaTitleSuffix?: string; globalMetaDescription?: string; slogan?: string; globalKeywords?: string[] };
      const name = siteSettings.siteName || seoDefaults.siteName;
      title = `${name}${en.metaTitleSuffix?.trim() ? ` ${en.metaTitleSuffix.trim()}` : enDefaults.metaTitleSuffix}`;
      description = en.globalMetaDescription?.trim() || en.slogan?.trim() || description;
      if (en.globalKeywords?.length) keywords = en.globalKeywords;
    } else {
      title = siteSettings.siteName ? `${siteSettings.siteName}${seoConfig.metaTitleSuffix || ''}` : title;
      description = seoConfig.globalMetaDescription || siteSettings.slogan || siteSettings.description || '';
      keywords = Array.isArray(seoConfig.globalKeywords) ? seoConfig.globalKeywords : [];
    }
  } catch {
    // fallback to defaults
  }

  const alternates = generateAlternates('', L);
  return {
    title,
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      type: 'website',
      locale: ogLocale(L),
      alternateLocale: [ogAlternateLocale(L)],
      images: generateOgImages(undefined, title),
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  return (
    <HomeTemplate lang={lang} />
  );
}

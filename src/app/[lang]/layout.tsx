/**
 * [lang]/layout.tsx
 *
 * Dil bazlı route segment layout'u (tr | en).
 * NextIntlClientProvider'ı sarar — tüm [lang] alt sayfaları
 * useTranslations() hook'unu kullanabilir. İngilizce sayfalar için site
 * geneli varsayılan metadata (panel → SEO → İngilizce) burada verilir.
 */

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { getMessages, isValidLocale, locales } from '@/i18n';
import HtmlLang from '@/components/HtmlLang';
import { hasDatabaseUrl } from '@/lib/prisma';
import { getCachedSiteSettings } from '@/lib/site-settings';
import { seoDefaults } from '@/models/_factory';

// Dil segmenti build'de önceden üretilir; alt sayfalar kendi revalidate değerleriyle ISR olur.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

interface LangLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== 'en') return {};
  let siteName = seoDefaults.siteName;
  let en = seoDefaults.seoConfig.en as { slogan?: string; metaTitleSuffix?: string; globalMetaDescription?: string; globalKeywords?: string[] };
  if (hasDatabaseUrl()) {
    try {
      const s = await getCachedSiteSettings();
      siteName = s.siteName || siteName;
      const saved = (s.seoConfig?.en || {}) as typeof en;
      en = {
        slogan: saved.slogan?.trim() || en.slogan,
        // Panel/temizleyici baştaki boşluğu kırpabilir: " | …" biçimi korunur
        metaTitleSuffix: saved.metaTitleSuffix?.trim() ? ` ${saved.metaTitleSuffix.trim()}` : en.metaTitleSuffix,
        globalMetaDescription: saved.globalMetaDescription?.trim() || en.globalMetaDescription,
        globalKeywords: saved.globalKeywords?.length ? saved.globalKeywords : en.globalKeywords,
      };
    } catch {
      // varsayılanlar
    }
  }
  const title = `${siteName}${en.metaTitleSuffix || ''}`;
  const description = en.globalMetaDescription || en.slogan || '';
  return {
    title,
    description,
    keywords: en.globalKeywords,
    openGraph: { title, description, siteName, locale: 'en_US', alternateLocale: ['tr_TR'], type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
    other: { 'apple-mobile-web-app-title': siteName },
  };
}

export default async function LangLayout({ children, params }: LangLayoutProps) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound(); // tanımsız dil kodu (/de, /xx) 404
  setRequestLocale(lang); // yoksa next-intl locale'i header'dan okur ve tüm sayfalar dinamikleşir
  const messages = await getMessages(lang);

  return (
    <NextIntlClientProvider locale={lang} messages={messages}>
      <HtmlLang lang={lang} />
      {children}
    </NextIntlClientProvider>
  );
}

import type { Metadata } from 'next';
import BreadcrumbsJsonLd from '@/components/seo/BreadcrumbsJsonLd';
import ServicesListJsonLd from '@/components/seo/ServicesListJsonLd';
import { ServicesIndexView } from '@/components/services/FxServicesViews';
import { getFxText } from '@/components/services/fx-server-text';
import { toFxLocale } from '@/content/fixral';
import { getFxData } from '@/lib/fx-data-server';
import { GENERIC_PAGE_TITLES, getPageSeoFor } from '@/lib/page-seo-server';
import { SITE_URL, generateAlternates, generateOgImages, ogAlternateLocale, ogLocale } from '@/lib/seo-utils';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const L = toFxLocale(lang);
  const t = await getFxText(L);
  // Panel → Sayfalar: dile göre SEO başlığı/açıklaması ve anahtar kelimeler; genel menü adları başlık olmaz
  const seo = await getPageSeoFor('services', L);
  const custom = seo.title && !GENERIC_PAGE_TITLES.includes(seo.title);
  const title = `${custom ? seo.title : t('svcPage.metaTitle')} | Fixral`;
  const description = (custom && seo.description) || t('svcPage.metaDescription');
  const alternates = generateAlternates('/services', L);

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
      images: generateOgImages(undefined, t('services.pageTitle')),
    },
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = toFxLocale(lang);
  const crumbs = await getFxText(L, 'breadcrumb');
  const { services } = await getFxData();

  return (
    <div className="min-h-dvh bg-background">
      <BreadcrumbsJsonLd
        items={[
          { name: crumbs('home'), item: `${SITE_URL}/${L}` },
          { name: crumbs('services'), item: `${SITE_URL}/${L}/services` },
        ]}
      />
      <ServicesListJsonLd
        baseUrl={SITE_URL}
        items={services.map((s) => ({
          name: s.text[L].name,
          url: `/${L}/services/${s.slug}`,
          description: s.text[L].short,
        }))}
      />
      <ServicesIndexView lang={L} />
    </div>
  );
}

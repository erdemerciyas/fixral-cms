import type { Metadata } from 'next';
import BreadcrumbsJsonLd from '@/components/seo/BreadcrumbsJsonLd';
import { SchemaMarkup } from '@/lib/schema-markup';
import { Fx3dIndexView } from '@/components/fx3d/Fx3dViews';
import { getFxText } from '@/components/services/fx-server-text';
import { toFxLocale } from '@/content/fixral';
import { cultsProfileUrl, getFx3dModels, type Fx3dModel } from '@/lib/cults3d';
import { GENERIC_PAGE_TITLES, getPageSeoFor } from '@/lib/page-seo-server';
import { SITE_URL, generateAlternates, generateOgImages, ogAlternateLocale, ogLocale } from '@/lib/seo-utils';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const L = toFxLocale(lang);
  const t = await getFxText(L);
  const seo = await getPageSeoFor('fx-3d', L);
  const title = `${seo.title && !GENERIC_PAGE_TITLES.includes(seo.title) ? seo.title : t('fx3d.metaTitle')} | Fixral`;
  const description = seo.description || t('fx3d.metaDescription');
  const alternates = generateAlternates('/fx-3d', L);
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
      images: generateOgImages(undefined, 'FX 3D'),
    },
  };
}

export default async function Fx3dPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = toFxLocale(lang);
  const crumbs = await getFxText(L, 'breadcrumb');
  let models: Fx3dModel[] = [];
  let error = false;
  try {
    models = await getFx3dModels(L);
  } catch (e) {
    console.error('[fx-3d] list', e);
    error = true;
  }

  return (
    <div className="min-h-dvh bg-background">
      <BreadcrumbsJsonLd
        items={[
          { name: crumbs('home'), item: `${SITE_URL}/${L}` },
          { name: crumbs('fx3d'), item: `${SITE_URL}/${L}/fx-3d` },
        ]}
      />
      {models.length > 0 && (
        <SchemaMarkup
          schema={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: models.map((m, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${SITE_URL}/${L}/fx-3d/${m.slug}`,
              name: m.name,
            })),
          }}
        />
      )}
      <Fx3dIndexView lang={L} models={models} error={error} profileUrl={cultsProfileUrl()} />
    </div>
  );
}

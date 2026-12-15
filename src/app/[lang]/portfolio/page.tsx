import { Suspense } from 'react';
import PortfolioTemplate from '@/templates/PortfolioTemplate';
import { getPortfolioItems } from '@/lib/data';
import Category from '@/models/Category';
import type { Metadata } from 'next';
import { getFxText } from '@/components/services/fx-server-text';
import { toFxLocale } from '@/content/fixral';
import { pageMetadata } from '@/lib/page-seo-server';
import { clip, leadText, normalizeCategoryList, normalizeProject, stripTags, type PfProject } from '@/components/portfolio/portfolio-data';
import PortfolioLoading from './loading';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getFxText(toFxLocale(lang));
  return pageMetadata({ pageId: 'portfolio', lang, path: '/portfolio', title: t('portfolio.eyebrow'), description: t('portfolio.lede') });
}

export default async function PortfolioPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toFxLocale((await params).lang);

  // getPortfolioItems hatayı kendi yakalar ([] döner); kategori sorgusu
  // başarısızsa veritabanına ulaşılamıyor demektir → tasarlanmış hata durumu.
  const rawItems = await getPortfolioItems(100);
  let loadError = false;
  let categories: ReturnType<typeof normalizeCategoryList> = [];
  try {
    const result = await Category.find({ isActive: true }).sort({ order: 1 }).lean();
    categories = normalizeCategoryList(JSON.parse(JSON.stringify(result)));
  } catch (error) {
    console.error('Portfolio categories fetch error:', error);
    loadError = rawItems.length === 0;
  }

  const items = (Array.isArray(rawItems) ? rawItems : [])
    // İngilizce listede yalnız İngilizce başlığı girilmiş projeler
    .filter((raw: unknown) => lang !== 'en' || !!(raw as { translations?: { en?: { title?: string } } })?.translations?.en?.title?.trim())
    .map((raw: unknown) => normalizeProject(raw, lang, categories))
    .filter((p: PfProject | null): p is PfProject => p !== null)
    // Liste için gereksiz ağır alanlar istemciye gönderilmez
    .map((p: PfProject) => ({
      ...p,
      content: undefined,
      models3D: [],
      images: p.images.slice(0, 1),
      excerpt: p.excerpt || leadText(p.description) || undefined,
      description: clip(stripTags(p.description), 600),
    }));

  return (
    // useSearchParams (filtre durumu) için Suspense sınırı
    <Suspense fallback={<PortfolioLoading />}>
      <PortfolioTemplate lang={lang} items={items} categories={categories} loadError={loadError} />
    </Suspense>
  );
}

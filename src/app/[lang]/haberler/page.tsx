import { Metadata } from 'next';
import News from '@/models/News';
import { NewsItem } from '@/types/news';
import { logger } from '@/core/lib/logger';
import PageHero from '@/components/common/PageHero';
import { getMessages } from '@/i18n';
import NewsListClient from '@/components/news/NewsListClient';
import { getFxData } from '@/lib/fx-data-server';
import { pageMetadata } from '@/lib/page-seo-server';
import { toFxLocale } from '@/content/fixral';

interface PageProps {
    params: Promise<{ lang: string }>;
    searchParams: Promise<{
        page?: string;
        search?: string;
        tag?: string;
    }>;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const messages = (await getMessages(toFxLocale(lang))) as { fx?: { news?: Record<string, string> } };
    const n = messages.fx?.news || {};
    return pageMetadata({ pageId: 'news', lang, path: '/haberler', title: n.crumb || 'News', description: n.lede || '' });
}

const ITEMS_PER_PAGE = 12;

/** Panelde doldurulmuş sayfa başlığı alanları çeviri metninin üstüne yazılır */
const pickFilled = (o: { eyebrow: string; title: string; lede: string }) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim())) as Record<string, string>;

type ListTranslation = { title: string; excerpt: string; content: string; keywords: string[] };

export default async function NewsListPage({ params: paramsPromise, searchParams: searchParamsPromise }: PageProps) {
    const { lang } = await paramsPromise;
    const L = toFxLocale(lang);
    const searchParams = await searchParamsPromise;
    let view: {
        page: number;
        search: string;
        tag: string;
        total: number;
        totalPages: number;
        allTags: string[];
        loadError?: boolean;
        serializedArticles: Array<{
            _id: string;
            slug: string;
            tags: string[];
            publishedAt?: string;
            createdAt: string;
            featuredImage?: { url: string; altText?: string };
            translations: Partial<Record<'tr' | 'en', ListTranslation>>;
        }>;
    };
    try {
        const page = Math.max(1, parseInt(searchParams.page || '1') || 1);
        // Arama metni düz metin olarak, sınırlı uzunlukta kullanılır
        const search = (searchParams.search || '').slice(0, 100).trim();
        const tag = (searchParams.tag || '').slice(0, 60).trim();

        const all = (await News.find({ status: 'published' })
            .sort({ publishedAt: -1 })
            .lean()) as NewsItem[];

        // Bu dilde başlığı girilmiş yazılar listelenir (İngilizce listede yalnız İngilizcesi olanlar)
        const inLang = all.filter((a) => a.translations?.[L]?.title?.trim());
        const q = search.toLocaleLowerCase(L === 'en' ? 'en' : 'tr');
        const matches = inLang.filter((a) => {
            if (tag && !(a.tags || []).includes(tag)) return false;
            if (!q) return true;
            const tx = a.translations[L];
            const hay = `${tx.title} ${tx.excerpt || ''} ${tx.content || ''} ${(a.tags || []).join(' ')}`.toLocaleLowerCase(L === 'en' ? 'en' : 'tr');
            return hay.includes(q);
        });

        const total = matches.length;
        const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
        const articles = matches.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
        const allTags = [...new Set(inLang.flatMap((a) => a.tags || []))];

        const serializedArticles = articles.map((a) => ({
            _id: String(a._id),
            slug: a.slug,
            tags: a.tags || [],
            publishedAt: a.publishedAt ? new Date(a.publishedAt).toISOString() : undefined,
            createdAt: new Date(a.createdAt).toISOString(),
            // Görsel alt metni panelde tek dilli: İngilizcede yazı başlığı kullanılır
            featuredImage: a.featuredImage ? { url: a.featuredImage.url, altText: L === 'en' ? a.translations[L].title : a.featuredImage.altText } : undefined,
            translations: {
                [L]: { title: a.translations[L].title, excerpt: a.translations[L].excerpt || '', content: '', keywords: [] },
            },
        }));

        view = { page, search, tag, total, totalPages, allTags, serializedArticles };
    } catch (error) {
        logger.error('Error rendering news list page', 'NEWS_LIST', { error });
        // Veri katmanı erişilemezse sayfa çökmez; tasarlanmış hata durumu gösterilir
        view = { page: 1, search: searchParams.search || '', tag: searchParams.tag || '', total: 0, totalPages: 0, allTags: [], serializedArticles: [], loadError: true };
    }

    const messages = (await getMessages(L)) as { fx?: { news?: Record<string, string> } };
    const fxNews = { ...(messages.fx?.news || {}), ...pickFilled((await getFxData()).site.pages.news[L]) };

    return (
      <div className="min-h-dvh bg-background">
        <PageHero
          title={fxNews.title || ''}
          description={fxNews.lede || ''}
          badge={fxNews.eyebrow}
          showButton={false}
          showBreadcrumbs={true}
        />

        <NewsListClient
          articles={view.serializedArticles}
          lang={L}
          locale={L}
          search={view.search}
          tag={view.tag}
          total={view.total}
          page={view.page}
          totalPages={view.totalPages}
          allTags={view.allTags}
          loadError={view.loadError}
        />
      </div>
    );
}

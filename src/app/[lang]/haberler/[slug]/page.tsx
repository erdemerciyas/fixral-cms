import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import News from '@/models/News';
import { ensureModels } from '@/lib/ensure-models';
import { logger } from '@/core/lib/logger';

import { SITE_URL, getBlogAlternates, generateOgImages, inLanguage, localePath, ogAlternateLocale, ogLocale } from '@/lib/seo-utils';
import { toFxLocale, type FxLocale } from '@/content/fixral';
import NewsDetailClient from '@/components/news/NewsDetailClient';
import sanitizeHtml from 'sanitize-html';

// Haber gövdesi istemcide dangerouslySetInnerHTML ile basılır; sunucuda temizlenir.
const COLOR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i];
const SANITIZE_OPTIONS = {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span', 'mark', 'u', 's']),
    allowedAttributes: {
        a: ['href', 'target', 'rel'],
        img: ['src', 'alt', 'width', 'height', 'loading'],
        '*': ['class', 'style', 'colspan', 'rowspan'],
    },
    allowedStyles: {
        '*': { color: COLOR, 'background-color': COLOR, 'text-align': [/^(left|right|center|justify)$/] },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
};

interface PageProps {
    params: Promise<{
        lang: string;
        slug: string;
    }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    try {
        const { slug, lang } = await params;
        const L = toFxLocale(lang);
        let newsDoc = await News.findOne({ slug }).lean();

        if (!newsDoc) {
            const decodedSlug = decodeURIComponent(slug);
            if (decodedSlug !== slug) {
                newsDoc = await News.findOne({ slug: decodedSlug }).lean();
            }
        }

        if (!newsDoc) {
            return {
                title: 'Not Found', robots: { index: false, follow: false },
                description: 'The requested news article was not found.',
            };
        }

        const news = newsDoc as any;
        if (news.status !== 'published') {
            return {
                title: 'Not Found', robots: { index: false, follow: false },
                description: 'The requested news article was not found.',
            };
        }

        const translations = normalizeTranslations(news.translations);
        const available = availableLocales(translations);
        const translation = (available.includes(L) ? translations[L] : translations.tr) || { title: '', metaDescription: '', keywords: [] };
        const description = translation.metaDescription || translation.excerpt || '';
        const alternates = getBlogAlternates(news.slug, L, { available });
        const ogImages = news.featuredImage?.url
            ? [{ url: news.featuredImage.url, width: 1200, height: 630, alt: L === 'en' ? translation.title : news.featuredImage.altText }]
            : generateOgImages(undefined, translation.title);

        return {
            title: translation.title,
            description,
            keywords: translation.keywords,
            alternates,
            openGraph: {
                title: translation.title,
                description,
                type: 'article',
                url: alternates.canonical,
                locale: ogLocale(L),
                alternateLocale: available.length > 1 ? [ogAlternateLocale(L)] : undefined,
                images: ogImages,
                publishedTime: news.publishedAt ? new Date(news.publishedAt).toISOString() : undefined,
                authors: [news.author?.name || ''],
            },
            twitter: {
                card: 'summary_large_image',
                title: translation.title,
                description,
                images: ogImages[0]?.url ? [ogImages[0].url] : [],
            },
        };
    } catch (error) {
        logger.error('Error generating metadata for news detail', 'NEWS_DETAIL', { error });
        return {
            title: 'News Article',
            description: 'Read the latest news article',
        };
    }
}

export async function generateStaticParams() {
    try {
        const news = await News.find({ status: 'published' })
            .select('slug translations')
            .lean();

        logger.info('Generated static params for news articles', 'NEWS_DETAIL', { count: news.length });

        // Her yazı, başlığı girilmiş her dil için üretilir
        return news.flatMap((item: { slug: string; translations?: unknown }) =>
            availableLocales(normalizeTranslations(item.translations)).map((lang) => ({ lang, slug: item.slug })),
        );
    } catch (error) {
        logger.error('Error generating static params for news', 'NEWS_DETAIL', { error });
        return [];
    }
}

export const revalidate = 3600; // admin kayıtları revalidateFx ile tüm layout'u tazeler

/** Başlığı girilmiş diller (Türkçe her zaman ilk) */
function availableLocales(translations: Record<string, { title?: unknown } | undefined>): FxLocale[] {
    return (['tr', 'en'] as FxLocale[]).filter((l) => { const t = translations?.[l]?.title; return typeof t === 'string' && t.trim() !== ''; });
}

function normalizeTranslations(translations: any): Record<string, any> {
    if (!translations) return {};
    if (translations instanceof Map) {
        const obj: Record<string, any> = {};
        translations.forEach((value: any, key: string) => {
            obj[key] = value;
        });
        return obj;
    }
    if (typeof translations === 'object' && !Array.isArray(translations)) {
        return translations;
    }
    return {};
}

async function findNewsWithRetry(slug: string): Promise<any | null> {
    await ensureModels('Portfolio', 'News');

    const slugsToTry = [slug];
    const decodedSlug = decodeURIComponent(slug);
    if (decodedSlug !== slug) {
        slugsToTry.push(decodedSlug);
    }

    for (const trySlug of slugsToTry) {
        try {
            const news = await News.findOne({ slug: trySlug })
                .populate('relatedPortfolioIds', 'title slug coverImage')
                .populate('relatedNewsIds', 'slug translations featuredImage')
                .lean();

            if (news) {
                const normalized = news as any;
                normalized.translations = normalizeTranslations(normalized.translations);
                if (normalized.relatedNewsIds && Array.isArray(normalized.relatedNewsIds)) {
                    normalized.relatedNewsIds = normalized.relatedNewsIds.map((rn: any) => {
                        if (rn && rn.translations) {
                            rn.translations = normalizeTranslations(rn.translations);
                        }
                        return rn;
                    });
                }
                return normalized;
            }
        } catch (populateError) {
            logger.warn('News populate failed, trying without populate', 'NEWS_DETAIL', {
                slug: trySlug,
                error: (populateError as Error).message
            });
            try {
                const news = await News.findOne({ slug: trySlug }).lean();
                if (news) {
                    const normalized = news as any;
                    normalized.translations = normalizeTranslations(normalized.translations);
                    normalized.relatedPortfolioIds = [];
                    normalized.relatedNewsIds = [];
                    return normalized;
                }
            } catch (fallbackError) {
                logger.error('News fallback query also failed', 'NEWS_DETAIL', {
                    slug: trySlug,
                    error: (fallbackError as Error).message
                });
            }
        }
    }
    return null;
}

async function prepareNewsView(slug: string, L: FxLocale) {
    try {
        const news = await findNewsWithRetry(slug);

        if (!news) {
            logger.warn('News article not found after retries', 'NEWS_DETAIL', {
                slug,
                decodedSlug: decodeURIComponent(slug)
            });
            return null;
        }

        if (news.status !== 'published') {
            logger.warn('News article not published', 'NEWS_DETAIL', { slug, status: news.status });
            return null;
        }

        // Bu dilde metni olmayan yazı Türkçe sürümüne yönlendirilir (çağıran sayfa)
        if (!availableLocales(news.translations).includes(L)) return { missing: true as const, slug: news.slug as string };
        const translation = news.translations[L];
        const pageUrl = `${SITE_URL}${localePath(L, `/haberler/${news.slug}`)}`;

        const jsonLd = {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: translation.title || news.slug,
            inLanguage: inLanguage(L),
            url: pageUrl,
            description: translation.metaDescription || translation.excerpt || undefined,
            image: news.featuredImage?.url || undefined,
            datePublished: news.publishedAt ? new Date(news.publishedAt).toISOString() : new Date(news.createdAt).toISOString(),
            dateModified: new Date(news.updatedAt).toISOString(),
            author: news.author?.name
                ? { '@type': 'Person', name: news.author.name }
                : { '@type': 'Organization', name: 'Fixral' },
            publisher: {
                '@type': 'Organization',
                name: 'Fixral',
                logo: {
                    '@type': 'ImageObject',
                    url: `${SITE_URL}/logo.png`,
                },
            },
            mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': pageUrl,
            },
        };

        const serializedNews = {
            slug: news.slug,
            status: news.status,
            tags: news.tags || [],
            publishedAt: news.publishedAt ? new Date(news.publishedAt).toISOString() : undefined,
            createdAt: new Date(news.createdAt).toISOString(),
            updatedAt: new Date(news.updatedAt).toISOString(),
            // Görsel alt metni panelde tek dilli: İngilizcede yazı başlığı kullanılır
            featuredImage: news.featuredImage ? { url: news.featuredImage.url, altText: L === 'en' ? translation.title : news.featuredImage.altText } : undefined,
            author: news.author ? { name: news.author.name, email: news.author.email } : undefined,
            relatedPortfolioIds: (news.relatedPortfolioIds || []).filter(Boolean).map((p: any) => ({
                _id: String(p._id),
                title: p.title,
                slug: p.slug,
                coverImage: p.coverImage,
            })),
            relatedNewsIds: (news.relatedNewsIds || []).filter(Boolean).map((rn: any) => ({
                _id: String(rn._id),
                slug: rn.slug,
                featuredImage: rn.featuredImage ? { url: rn.featuredImage.url, altText: L === 'en' ? rn.translations?.en?.title || '' : rn.featuredImage.altText } : undefined,
                translations: { [L]: { title: rn.translations?.[L]?.title || rn.translations?.tr?.title || '' } },
            })),
        };

        const serializedTranslation = {
            title: translation.title || '',
            excerpt: translation.excerpt || '',
            content: sanitizeHtml(typeof translation.content === 'string' ? translation.content : '', SANITIZE_OPTIONS),
            metaDescription: translation.metaDescription || '',
            keywords: translation.keywords || [],
        };

        return { missing: false as const, jsonLd, serializedNews, serializedTranslation };
    } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        const errStack = error instanceof Error ? error.stack : undefined;
        logger.error('Error rendering news detail page', 'NEWS_DETAIL', { error: errMsg, stack: errStack });
        return null;
    }
}

export default async function NewsDetailPage({ params: paramsPromise }: PageProps) {
    const { lang, slug } = await paramsPromise;
    const L = toFxLocale(lang);
    const view = await prepareNewsView(slug, L);
    if (!view) {
        notFound();
    }
    if (view.missing) redirect(localePath('tr', `/haberler/${view.slug}`));
    const { jsonLd, serializedNews, serializedTranslation } = view;

    return (
        <div className="min-h-dvh bg-background">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
            />

            <NewsDetailClient
                lang={L}
                news={serializedNews}
                translation={serializedTranslation}
            />
        </div>
    );
}

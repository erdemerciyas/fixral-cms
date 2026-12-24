import { MetadataRoute } from 'next';
import News from '../models/News';
import Portfolio from '../models/Portfolio';
import { SITE_URL, SEO_LOCALES, localePath, type SeoLocale } from '../lib/seo-utils';
import { getFxData } from '../lib/fx-data-server';
import { visibleSoftware } from '../content/fx-data';
import { getFx3dModels } from '../lib/cults3d';

export const revalidate = 3600; // Cache sitemap for 1 hour

type Freq = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

/**
 * Bir içerik için, bulunduğu her dilde ayrı bir URL girdisi üretir; her girdi
 * diğer dil karşılıklarını (hreflang: tr, en, x-default) listeler.
 */
function localized(
    sub: string,
    opts: { lastModified?: Date; changeFrequency: Freq; priority: number; locales?: readonly SeoLocale[] },
): MetadataRoute.Sitemap {
    const locales = opts.locales?.length ? opts.locales : SEO_LOCALES;
    const languages: Record<string, string> = {};
    for (const l of locales) languages[l] = `${SITE_URL}${localePath(l, sub)}`;
    languages['x-default'] = `${SITE_URL}${localePath(locales.includes('tr') ? 'tr' : locales[0], sub)}`;
    return locales.map((l) => ({
        url: `${SITE_URL}${localePath(l, sub)}`,
        lastModified: opts.lastModified ?? new Date(),
        changeFrequency: opts.changeFrequency,
        priority: opts.priority,
        alternates: { languages },
    }));
}

/** Başlığı girilmiş diller */
function translatedLocales(translations: unknown): SeoLocale[] {
    const t = (translations && typeof translations === 'object' ? translations : {}) as Record<string, { title?: unknown } | undefined>;
    return SEO_LOCALES.filter((l) => typeof t[l]?.title === 'string' && (t[l]!.title as string).trim() !== '');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Statik sayfalar (iki dil: /tr ve /en; haberler /tr/haberler ↔ /en/news)
    const staticPages: MetadataRoute.Sitemap = [
        ...localized('', { changeFrequency: 'daily', priority: 1 }),
        ...localized('/contact', { changeFrequency: 'monthly', priority: 0.8 }),
        ...localized('/services', { changeFrequency: 'weekly', priority: 0.8 }),
        ...localized('/portfolio', { changeFrequency: 'weekly', priority: 0.8 }),
        ...localized('/haberler', { changeFrequency: 'daily', priority: 0.8 }),
        ...localized('/software', { changeFrequency: 'weekly', priority: 0.8 }),
        ...localized('/videos', { changeFrequency: 'weekly', priority: 0.7 }),
        ...localized('/fx-3d', { changeFrequency: 'weekly', priority: 0.8 }),
        ...localized('/privacy', { changeFrequency: 'yearly', priority: 0.2 }),
        ...localized('/cookies', { changeFrequency: 'yearly', priority: 0.2 }),
    ];

    const dynamicUrls: MetadataRoute.Sitemap = [];

    try {
        // Hizmet ve yazılım detayları (panel + katalog)
        const fx = await getFxData();
        fx.services.forEach((s) => {
            dynamicUrls.push(...localized(`/services/${s.slug}`, { changeFrequency: 'monthly', priority: 0.7, locales: s.locales }));
        });
        visibleSoftware(fx.software).forEach((sw) => {
            const locales = SEO_LOCALES.filter((l) => l === 'tr' || !!(sw.text[l]?.tagline?.trim() || sw.text[l]?.lede?.trim()));
            const images = [sw.media?.cover, ...(sw.media?.gallery ?? []).map(([src]) => src)].filter((u): u is string => !!u?.startsWith('http'));
            dynamicUrls.push(...localized(`/software/${sw.slug}`, { changeFrequency: 'monthly', priority: 0.7, locales }).map((e) => (images.length ? { ...e, images } : e)));
        });
    } catch (error) {
        console.error('Sitemap hizmet/yazılım URL\'leri oluşturulurken hata:', error);
    }

    try {
        // FX 3D model detayları (Cults3D) — slug iki dilde aynı
        (await getFx3dModels('tr')).forEach((m) => {
            const lastModified = m.publishedAt ? new Date(m.publishedAt) : new Date();
            dynamicUrls.push(...localized(`/fx-3d/${m.slug}`, { lastModified, changeFrequency: 'monthly', priority: 0.6 }));
        });
    } catch (error) {
        console.error('Sitemap FX 3D URL\'leri oluşturulurken hata:', error);
    }

    try {
        // Haber URL'leri: yalnız metni girilmiş dillerde
        const newsItems = await News.find({ status: 'published' }).select('slug translations updatedAt createdAt').lean();
        newsItems.forEach((post: any) => {
            const locales = translatedLocales(post.translations);
            if (!locales.length) return;
            const lastModified = new Date(post.updatedAt || post.createdAt || Date.now());
            dynamicUrls.push(...localized(`/haberler/${post.slug}`, { lastModified, changeFrequency: 'weekly', priority: 0.7, locales }));
        });

        // Portfolyo URL'leri: Türkçe her zaman, İngilizce başlığı girilmişse
        const portfolios = await Portfolio.find({ isActive: true }).select('slug translations updatedAt createdAt').lean();
        portfolios.forEach((portfolio: any) => {
            const locales = SEO_LOCALES.filter((l) => l === 'tr' || translatedLocales(portfolio.translations).includes(l));
            const lastModified = new Date(portfolio.updatedAt || portfolio.createdAt || Date.now());
            dynamicUrls.push(...localized(`/portfolio/${portfolio.slug}`, { lastModified, changeFrequency: 'monthly', priority: 0.6, locales }));
        });

    } catch (error) {
        console.error('Sitemap dinamik URL\'leri oluşturulurken hata:', error);
    }

    return [...staticPages, ...dynamicUrls];
}

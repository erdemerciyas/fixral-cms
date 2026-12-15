import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BreadcrumbsJsonLd from '@/components/seo/BreadcrumbsJsonLd';
import { SchemaMarkup } from '@/lib/schema-markup';
import { SoftwareDetailView } from '@/components/software/FxSoftwareViews';
import { clampDescription, getFxText } from '@/components/services/fx-server-text';
import { SOFTWARE, softwareName, toFxLocale, type FxLocale, type SoftwareDef } from '@/content/fixral';
import { FX_LOCALES } from '@/content/fx-data';
import { getFxData } from '@/lib/fx-data-server';
import { SPLITTER_SLUG, splitterShowcase } from '@/content/splitter-showcase';

/** Panelde aktif olan yazılımı bulur (pasif kayıt 404 verir) */
async function findSoftware(slug: string) {
  const sw = (await getFxData()).software.find((s) => s.slug === slug);
  return sw && sw.isActive ? sw : undefined;
}

/** Kendi metni girilmiş diller: İngilizce metni boş olan panel yazılımı yalnız Türkçe sayılır */
const swLocales = (sw: { text: Partial<Record<FxLocale, { tagline?: string; lede?: string }>> }): FxLocale[] =>
  FX_LOCALES.filter((l) => l === 'tr' || !!(sw.text[l]?.tagline?.trim() || sw.text[l]?.lede?.trim()));
import { SITE_URL, generateAlternates, generateOgImages, inLanguage, ogAlternateLocale, ogLocale } from '@/lib/seo-utils';

/** Panelde göreli girilen görsel adresini mutlak yapar */
const absUrl = (u?: string) => (u ? (u.startsWith('/') ? `${SITE_URL}${u}` : u) : undefined);

export const revalidate = 60;
// Panelden eklenen yeni yazılımlar derleme gerektirmeden yayınlanır
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return FX_LOCALES.flatMap((lang) => SOFTWARE.map((sw) => ({ lang, slug: sw.slug })));
}

/** schema.org kategori: tarayıcı uygulamaları ve gömülü firmware ayrı tanımlanır */
const CATEGORY: Record<SoftwareDef['viz'], { category: string; os: string }> = {
  split: { category: 'DesignApplication', os: 'Web' },
  toolpath: { category: 'DesignApplication', os: 'Web' },
  flow: { category: 'DesignApplication', os: 'Web' },
  gauge: { category: 'UtilitiesApplication', os: 'ESP32-S3 (ESP-IDF 5.3)' },
  game: { category: 'GameApplication', os: 'Android, Web' },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const L = toFxLocale(lang);
  const sw = await findSoftware(slug);
  if (!sw) return { title: 'Not Found', robots: { index: false } };
  const available = swLocales(sw);
  const tx = available.includes(L) ? sw.text[L] : sw.text.tr;
  const name = softwareName(sw, L);
  const long = tx.tagline ? `${name}: ${tx.tagline.replace(/\.$/, '')}` : name;
  const title = `${long.length <= 62 ? long : [name, tx.kicker].filter(Boolean).join(' · ')} | Fixral`;
  const description = clampDescription(tx.lede || tx.tagline || name);
  const alternates = generateAlternates(`/software/${sw.slug}`, L, { available });
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      type: 'website',
      locale: ogLocale(L),
      alternateLocale: available.length > 1 ? [ogAlternateLocale(L)] : undefined,
      images: generateOgImages(absUrl(sw.media?.share || sw.media?.cover), name),
    },
  };
}

export default async function SoftwareDetailPage({ params }: PageProps) {
  const { lang, slug } = await params;
  const L = toFxLocale(lang);
  const sw = await findSoftware(slug);
  if (!sw) notFound();
  const tx = swLocales(sw).includes(L) ? sw.text[L] : sw.text.tr;
  const name = softwareName(sw, L);
  const crumbs = await getFxText(L, 'breadcrumb');
  const url = `${SITE_URL}/${L}/software/${sw.slug}`;
  const cat = CATEGORY[sw.viz];

  return (
    <div className="min-h-dvh bg-background">
      <BreadcrumbsJsonLd
        items={[
          { name: crumbs('home'), item: `${SITE_URL}/${L}` },
          { name: crumbs('software'), item: `${SITE_URL}/${L}/software` },
          { name, item: url },
        ]}
      />
      <SchemaMarkup
        schema={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name,
          ...(name !== sw.name ? { alternateName: sw.name } : {}),
          description: tx.lede || tx.tagline,
          applicationCategory: cat.category,
          operatingSystem: cat.os,
          ...(sw.version ? { softwareVersion: sw.version } : {}),
          url: sw.url || url,
          ...(sw.media?.cover ? { image: absUrl(sw.media.cover) } : {}),
          ...(sw.media?.gallery?.length ? { screenshot: sw.media.gallery.map(([src]) => absUrl(src)) } : {}),
          ...(sw.url ? { installUrl: sw.url } : sw.repo ? { downloadUrl: sw.repo } : {}),
          sameAs: [sw.repo, url].filter(Boolean),
          isAccessibleForFree: true,
          inLanguage: inLanguage(L),
          featureList: tx.features.map(([a]) => a),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
          author: { '@type': 'Organization', name: 'FIXRAL', url: SITE_URL },
        }}
      />
      {sw.repo && <SchemaMarkup
        schema={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name,
          codeRepository: sw.repo,
          url: sw.repo,
          ...(sw.version ? { version: sw.version } : {}),
        }}
      />}
      {sw.slug === SPLITTER_SLUG && <>
        {splitterShowcase(L).videos.map((v) => (
          <SchemaMarkup
            key={v.id}
            schema={{
              '@context': 'https://schema.org',
              '@type': 'VideoObject',
              name: v.title,
              description: `${name}: ${v.title}`,
              thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
              uploadDate: v.uploadDate,
              embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
              contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
              inLanguage: v.lang,
            }}
          />
        ))}
        <SchemaMarkup
          schema={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: inLanguage(L),
            mainEntity: splitterShowcase(L).faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
          }}
        />
      </>}
      <SoftwareDetailView lang={L} slug={sw.slug} />
    </div>
  );
}

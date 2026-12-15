import type { Metadata } from 'next';
import PageHero from '@/components/common/PageHero';
import BreadcrumbsJsonLd from '@/components/seo/BreadcrumbsJsonLd';
import VideosClient from '@/components/videos/VideosClient';
import { getMessages } from '@/i18n';
import { getFxData } from '@/lib/fx-data-server';
import { toFxLocale } from '@/content/fixral';
import { SITE_URL, localePath } from '@/lib/seo-utils';
import { pageMetadata } from '@/lib/page-seo-server';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const messages = (await getMessages(lang)) as { fx?: { videos?: Record<string, string> } };
  const v = messages.fx?.videos || {};
  return pageMetadata({ pageId: 'videos', lang, path: '/videos', title: v.crumb || 'Videos', description: v.lede || '' });
}

/** Panelde doldurulmuş sayfa başlığı alanları çeviri metninin üstüne yazılır */
const pickFilled = (o: { eyebrow: string; title: string; lede: string }) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim())) as Record<string, string>;

export default async function VideosPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  // Başlık metinleri tasarım sisteminden (fx.videos) gelir; yönetim panelindeki
  // sayfa ayarları metadata için kullanılmaya devam eder.
  const L = toFxLocale(lang);
  const messages = (await getMessages(L)) as { fx?: { videos?: Record<string, string> }; breadcrumb?: Record<string, string> };
  const fxVideos = { ...(messages.fx?.videos || {}), ...pickFilled((await getFxData()).site.pages.videos[toFxLocale(lang)]) };

  return (
    <div className="min-h-dvh bg-background">
      <PageHero
        title={fxVideos.title}
        description={fxVideos.lede}
        badge={fxVideos.eyebrow}
        showButton={false}
        showBreadcrumbs={true}
      />

      <BreadcrumbsJsonLd
        items={[
          { name: messages.breadcrumb?.home || 'Home', item: `${SITE_URL}${localePath(L)}` },
          { name: messages.breadcrumb?.videos || 'Videos', item: `${SITE_URL}${localePath(L, '/videos')}` },
        ]}
      />

      <VideosClient lang={L} />
    </div>
  );
}

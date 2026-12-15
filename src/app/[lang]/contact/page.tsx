import type { Metadata } from 'next';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/page-seo-server';
import ContactClient from './ContactClient';

export const revalidate = 3600;

type ContactMeta = { title: string; description: string };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const messages = (await getMessages(lang)) as { fx?: { contact?: { meta?: ContactMeta } } };
  const meta: ContactMeta = messages.fx?.contact?.meta ?? {
    title: 'İletişim ve teklif | FIXRAL',
    description: 'Parçanızı dört kısa adımda anlatın; iki iş günü içinde yöntem, süre ve fiyatla dönelim.',
  };

  return pageMetadata({ pageId: 'contact', lang, path: '/contact', title: meta.title, description: meta.description, rawTitle: true });
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <ContactClient lang={lang} />;
}

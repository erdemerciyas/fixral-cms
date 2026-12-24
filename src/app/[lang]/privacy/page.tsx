import LegalPage, { legalMetadata } from '@/components/LegalPage';

export const revalidate = 3600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  return legalMetadata('privacy', (await params).lang);
}

export default async function Page({ params }: Props) {
  return <LegalPage page="privacy" lang={(await params).lang} />;
}

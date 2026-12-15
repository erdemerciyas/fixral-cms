import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const prisma = new PrismaClient();

async function main() {
  // Yalnız temel kurulum kayıtları (örnek / sahte içerik yok)

  // SiteSettings
  await prisma.siteSettingsRow.upsert({
    where: { id: '64f000000000000000000001' },
    update: {},
    create: {
      id: '64f000000000000000000001',
      siteName: 'Fixral',
      slogan: '',
      isActive: true,
      logo: { url: '', alt: 'Site Logo', width: 200, height: 60 },
      colors: { primary: '#003450', secondary: '#075985', accent: '#0369a1' },
      socialMedia: { linkedin: '', twitter: '', github: '', instagram: '' },
      seo: { metaTitle: '', metaDescription: '', keywords: [] },
      contact: { email: '', phone: '', address: '' },
      analytics: {
        googleAnalyticsId: '',
        googleTagManagerId: '',
        googleSiteVerification: '',
        enableAnalytics: false,
      },
      system: { maxUploadSize: 10 },
      themeConfig: {
        colors: { primary: '#003450', secondary: '#3A506B', accent: '#003450', background: '#F8F9FA', text: '#3D3D3D' },
        layout: { maxWidth: 1280, sidebar: false, headerStyle: 'fixed', footerStyle: 'simple' },
        features: { heroSlider: true, portfolioGrid: true, blogList: true, contactForm: true },
        fonts: { heading: 'Inter', body: 'Inter' },
      },
      seoConfig: { metaTitleSuffix: ' | Fixral', globalMetaDescription: '', globalKeywords: [], enableSchemaMarkup: true, enableOpenGraph: true, enableTwitterCards: true },
      analyticsConfig: { googleAnalyticsId: '', googleTagManagerId: '', googleSiteVerification: '', enablePageViewTracking: true },
      socialMediaConfig: { twitter: '', instagram: '', linkedin: '', github: '', facebook: '', youtube: '', enableSharing: true, showShareCount: false },
    },
  });

  // Language
  await prisma.languageRow.upsert({
    where: { id: '64f000000000000000000003' },
    update: {},
    create: {
      id: '64f000000000000000000003',
      code: 'tr',
      label: 'Turkce',
      nativeLabel: 'Turkce',
      flag: 'TR',
      isDefault: true,
      isActive: true,
      direction: 'ltr',
    },
  });

  // Settings
  await prisma.settingRow.upsert({
    where: { id: '64f000000000000000000004' },
    update: {},
    create: {
      id: '64f000000000000000000004',
      key: 'site',
      value: {
        siteName: 'Fixral',
        siteTitle: 'Fixral',
        siteDescription: '',
        siteKeywords: '',
        siteUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        logo: '',
        favicon: '/favicon.ico',
        isActive: true,
      },
    },
  });

  // Yönetici hesabı ve örnek içerik oluşturulmaz: ilk yönetici panelden / güvenli kurulumla
  // açılır. Sahte kullanıcı, haber, proje, slider, kategori, iletişim kaydı yoktur.
  console.log('Temel kurulum kayıtları hazır (site ayarları, dil, genel ayar).');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seed completed.');
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

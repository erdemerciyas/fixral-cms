import { sanitizeSiteSeoEn } from '@/lib/page-i18n';
import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import SiteSettings from '../../../../models/SiteSettings';
import { withSecurity, SecurityConfigs } from '../../../../lib/security-middleware';
import { withFxRevalidate } from '@/lib/fx-revalidate';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// GET: Site ayarlarını getir
export const GET = withSecurity(SecurityConfigs.admin)(async () => {
  try {
    const settings = await SiteSettings.getSiteSettings();

    return NextResponse.json(settings, { status: 200 });
  } catch (error) {
    console.error('Site ayarları getirilirken hata:', error);
    return NextResponse.json(
      { error: 'Site ayarları getirilemedi' },
      { status: 500 }
    );
  }
});

// PUT: Site ayarlarını güncelle
const PUT__handler = withSecurity(SecurityConfigs.admin)(async (request: NextRequest) => {
  try {
    const updateData = await request.json();

    // Güvenlik kontrolü - sadece belirlenen alanları güncelle
    const allowedFields = [
      'logo',
      'siteName',
      'logoText',
      'slogan',
      'description',
      'colors',
      'socialMedia',
      'seo',
      'contact',
      'siteUrl',
      'timezone',
      'language',
      'favicon',
      'maintenanceMode',
      'allowRegistration',
      'enableComments',
      'analytics',
      'system',
      'seoConfig',
      'analyticsConfig',
      'socialMediaConfig'
    ];

    const filteredData: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        filteredData[field] = updateData[field];
      }
    }

    // İngilizce SEO alanları düz metin olarak doğrulanır (etiket, kontrol karakteri, aşırı uzunluk atılır)
    const seoConfig = filteredData.seoConfig;
    if (seoConfig && typeof seoConfig === 'object' && !Array.isArray(seoConfig) && 'en' in seoConfig) {
      filteredData.seoConfig = { ...seoConfig, en: sanitizeSiteSeoEn((seoConfig as Record<string, unknown>).en) };
    }

    console.log('Admin Site Settings Update:', {
      incoming: Object.keys(updateData),
      filtered: Object.keys(filteredData),
      analytics: filteredData.analytics
    });

    const settings = await SiteSettings.updateSiteSettings(filteredData);

    // Root layout'un 60 sn'lik site-settings önbelleğini anında tazele
    revalidateTag('site-settings', 'max');

    return NextResponse.json(
      {
        message: 'Site ayarları başarıyla güncellendi',
        settings
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Site ayarları güncellenirken hata:', error);
    return NextResponse.json(
      { error: 'Site ayarları güncellenemedi' },
      { status: 500 }
    );
  }
});

interface SiteSettingsRequest {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  github?: string;
  youtube?: string;
}

const POST__handler = withSecurity(SecurityConfigs.admin)(async (request: NextRequest) => {
  try {
    const body: SiteSettingsRequest = await request.json();

    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = new SiteSettings(body);
    } else {
      Object.assign(settings, body);
    }

    await settings.save();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Site settings update error:', error);
    return NextResponse.json({
      error: 'Ayarlar güncellenirken bir hata oluştu'
    }, { status: 500 });
  }
});

// Panel → site canlı tazeleme (redesign 2026)
export const POST = withFxRevalidate(POST__handler);
export const PUT = withFxRevalidate(PUT__handler);

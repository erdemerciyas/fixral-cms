import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../../lib/auth';
import PageSetting from '../../../../../models/PageSetting';
import { withFxRevalidate } from '@/lib/fx-revalidate';
import { sanitizePageInput } from '@/lib/page-i18n';

// GET - Belirli bir sayfanın ayarlarını getir
export async function GET(request: NextRequest, props: { params: Promise<{ pageId: string }> }) {
  const params = await props.params;
  try {
    const { pageId } = params;
    
    const pageSettings = await PageSetting.findOne({ pageId });

    if (!pageSettings) {
      // Sayfa ayarı bulunamazsa, varsayılan değerleri döndür
      return NextResponse.json({
        title: pageId.charAt(0).toUpperCase() + pageId.slice(1), // 'portfolio' -> 'Portfolio'
        description: '',
        isActive: true,
        showInNavigation: pageId !== 'product-detail'
      });
    }

    return NextResponse.json(pageSettings);
  } catch (error) {
    console.error('Page settings getirme hatası:', error);
    // Graceful fallback: return minimal defaults so UI keeps working
    const { pageId } = params;
    return NextResponse.json({
      title: pageId.charAt(0).toUpperCase() + pageId.slice(1),
      description: '',
      buttonText: '',
      buttonLink: ''
    });
  }
}

// PUT - Belirli bir sayfanın ayarlarını güncelle
async function PUT__handler(request: NextRequest, props: { params: Promise<{ pageId: string }> }) {
  const params = await props.params;
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Yetkisiz erişim' },
        { status: 401 }
      );
    }

    const { pageId } = params;
    // Beyaz liste + doğrulama (bilinmeyen alanlar ve güvensiz yollar atılır)
    const updateData = sanitizePageInput(await request.json());
    delete updateData.pageId;
    
    const updatedPage = await PageSetting.findOneAndUpdate(
      { pageId },
      { ...updateData, updatedAt: new Date() },
      { new: true, upsert: true } // upsert: true - eğer sayfa yoksa oluşturur
    );

    if (!updatedPage) {
      return NextResponse.json(
        { error: 'Sayfa bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        message: 'Sayfa ayarları başarıyla güncellendi',
        page: updatedPage 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Page settings güncelleme hatası:', error);
    return NextResponse.json(
      { error: 'Sayfa ayarları güncellenemedi' },
      { status: 500 }
    );
  }
}

// Panel → site canlı tazeleme (redesign 2026)
export const PUT = withFxRevalidate(PUT__handler);

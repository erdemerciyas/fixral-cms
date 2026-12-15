import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import PageSetting from '@/models/PageSetting';
import { withFxRevalidate } from '@/lib/fx-revalidate';
import { sanitizePageInput } from '@/lib/page-i18n';

/**
 * GET /api/admin/pages - List all page settings for admin
 */
export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const pages = await PageSetting.find()
      .sort({ order: 1 })
      .select('_id pageId title path description icon isExternal isActive showInNavigation order config createdAt updatedAt');

    const filteredPages = pages.filter((p: { pageId: string }) => p.pageId !== 'product-detail');

    const response = NextResponse.json(filteredPages);
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    return response;
  } catch (error) {
    console.error('Error fetching pages:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pages' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/pages - Create a new page setting
 */
async function POST__handler(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Beyaz liste + doğrulama (bilinmeyen alanlar atılır, metinler düz metin, config.i18n temizlenir)
    const body = sanitizePageInput(await req.json(), false);
    if (!body.title) {
      return NextResponse.json({ success: false, error: 'Başlık gerekli' }, { status: 400 });
    }
    if (!body.pageId) body.pageId = String(body.title).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || `page-${Date.now()}`;
    const page = new PageSetting({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await page.save();

    return NextResponse.json(
      { success: true, data: page },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating page:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create page' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/pages - Update page order
 */
async function PUT__handler(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const raw = await req.json();
    if (!Array.isArray(raw)) {
      return NextResponse.json({ success: false, error: 'Geçersiz veri' }, { status: 400 });
    }
    const pages = raw
      .filter((p) => p && typeof p.pageId === 'string' && Number.isFinite(Number(p.order)))
      .map((p) => ({ pageId: String(p.pageId).slice(0, 60), order: Math.max(0, Math.trunc(Number(p.order))) }));
    // Update all pages with new order
    const updatePromises = pages.map((page: { pageId: string; order: number }) =>
      PageSetting.findOneAndUpdate(
        { pageId: page.pageId },
        { order: page.order },
        { new: true }
      )
    );

    await Promise.all(updatePromises);

    return NextResponse.json({ success: true, message: 'Page order updated' });
  } catch (error) {
    console.error('Error updating page order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update page order' },
      { status: 500 }
    );
  }
}

export const POST = withFxRevalidate(POST__handler);

export const PUT = withFxRevalidate(PUT__handler);

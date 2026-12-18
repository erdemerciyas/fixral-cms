import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { rateLimit, getClientIP, RATE_LIMITS } from '@/lib/rate-limit';
import { SecurityHeaders, getPageType } from '@/lib/security-headers';
import { logger } from '@/core/lib/logger';

const locales = ['tr', 'en'];
const defaultLocale = 'tr';

// Dile göre yanlış/eski bölüm adları kalıcı olarak doğru adrese yönlenir
const LOCALIZED_ROUTE_MAP: Record<string, Record<string, string>> = {
  tr: { noticias: 'haberler', news: 'haberler' },
  en: { noticias: 'news', haberler: 'news' },
};

// Herkese açık adres → dosya sistemindeki rota (İngilizce /en/news → [lang]/haberler)
const LOCALIZED_REWRITE_MAP: Record<string, Record<string, string>> = {
  en: { news: 'haberler' },
};

let pageSettingsCache: { data: PageSetting[]; timestamp: number } | null = null;
const PAGE_SETTINGS_CACHE_TTL = 60 * 1000;

interface PageSetting {
  pageId: string;
  path: string;
  isActive?: boolean;
}

export function clearPageSettingsCache() {
  pageSettingsCache = null;
}

async function getPageSettings(origin: string): Promise<PageSetting[]> {
  const now = Date.now();
  if (pageSettingsCache && now - pageSettingsCache.timestamp < PAGE_SETTINGS_CACHE_TTL) {
    return pageSettingsCache.data;
  }

  try {
    // Edge-safe: Prisma yerine public GET endpoint'i kullanılır (nav için zaten açık)
    const res = await fetch(`${origin}/api/admin/page-settings`, {
      headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`page-settings ${res.status}`);
    const rows = (await res.json()) as PageSetting[];
    const pages: PageSetting[] = rows.map((r) => ({
      pageId: r.pageId,
      path: r.path,
      isActive: r.isActive,
    }));
    pageSettingsCache = { data: pages, timestamp: now };
    return pages;
  } catch {
    logger.warn('Middleware page settings fetch error', 'MIDDLEWARE');
    return pageSettingsCache?.data || [];
  }
}

function getLocale(request: NextRequest): string {
  const pathname = request.nextUrl.pathname;
  const segments = pathname.split('/');
  if (segments.length >= 2 && locales.includes(segments[1])) {
    return segments[1];
  }

  // 1) Kullanıcının dil seçiciden yaptığı seçim
  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  if (saved && locales.includes(saved)) return saved;

  // 2) Tarayıcı dili Türkçe ise Türkçe
  const acceptLanguage = request.headers.get('accept-language');
  const preferred = acceptLanguage ? acceptLanguage.split(',')[0].split('-')[0].trim().toLowerCase() : '';
  if (preferred === 'tr') return 'tr';

  // 3) Ülke (Vercel): Türkiye → Türkçe, diğer ülkeler → İngilizce
  const country = request.headers.get('x-vercel-ip-country');
  if (country) return country.toUpperCase() === 'TR' ? 'tr' : 'en';

  // 4) Ülke bilinmiyorsa tarayıcı dili, o da yoksa varsayılan
  if (locales.includes(preferred)) return preferred;
  return defaultLocale;
}

function detectSuspiciousActivity(request: NextRequest): boolean {
  const url = request.url.toLowerCase();
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';

  const patterns = [
    /\.\./,
    /\/etc\/passwd/,
    /\/proc\//,
    /<script/i,
    /javascript:/i,
    /data:.*base64/i,
    /union.*select/i,
    /drop.*table/i,
    /exec\(/i,
    /eval\(/i,
  ];
  for (const p of patterns) if (p.test(url)) return true;

  const suspiciousAgents = [
    'sqlmap', 'nikto', 'nmap', 'masscan', 'nessus', 'openvas', 'burpsuite', 'w3af', 'havij', 'pangolin'
  ];
  return suspiciousAgents.some(a => userAgent.includes(a));
}

function getRateLimitType(pathname: string): keyof typeof RATE_LIMITS {
  if (pathname.includes('/login') || pathname.includes('/signin')) return 'LOGIN';
  if (pathname.includes('/register') || pathname.includes('/signup')) return 'REGISTER';
  if (pathname.includes('/reset-password') || pathname.includes('/forgot-password')) return 'PASSWORD_RESET';
  if (pathname.includes('/contact')) return 'CONTACT';
  if (pathname.includes('/upload')) return 'UPLOAD';
  if (pathname.startsWith('/api/auth')) return 'AUTH';
  if (pathname.startsWith('/api/admin')) return 'API_STRICT';
  if (pathname.startsWith('/api/')) return 'API_MODERATE';
  return 'GENERAL';
}

async function checkPageAccess(path: string, origin: string): Promise<boolean> {
  try {
    if (path.startsWith('/admin') || path.startsWith('/api')) return true;
    if (path.includes('.') || path.startsWith('/_next')) return true;
    if (path.startsWith('/portfolio') || path.match(/^\/[a-z]{2}\/portfolio/)) return true;

    const pageId = path === '/' ? 'home' : path.slice(1);

    const pathParts = path.split('/');
    if (pathParts.length >= 3 && locales.includes(pathParts[1])) {
      const localizedPageId = pathParts.slice(2).join('/');
      const pageSettings = await getPageSettings(origin);

      let pageSetting = pageSettings.find((page) => page.path === path);
      if (!pageSetting) {
        pageSetting = pageSettings.find((page) => page.pageId === localizedPageId);
      }
      if (!pageSetting) {
        pageSetting = pageSettings.find((page) => page.pageId === pageId);
      }

      if (!pageSetting) return true;
      return pageSetting.isActive === true;
    } else {
      const pageSettings = await getPageSettings(origin);
      const pageSetting = pageSettings.find((page) => page.pageId === pageId || page.path === path);
      if (!pageSetting) return true;
      return pageSetting.isActive === true;
    }
  } catch {
    return true;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const clientIP = getClientIP(request);

  // Skip static and internal files
  if (
    pathname.startsWith('/_next') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/robots') ||
    pathname.startsWith('/sitemap') ||
    pathname.startsWith('/play/') // oyunun web sürümü (next.config rewrites)
  ) {
    return NextResponse.next();
  }

  // Vercel varsayılan domain'i asıl domain'e kalıcı yönlenir (yinelenen içerik / Search Console uyumu)
  if (request.headers.get('host') === 'fixral-cms.vercel.app' && !pathname.startsWith('/api')) {
    return NextResponse.redirect(`https://www.fixral.com${pathname}${request.nextUrl.search}`, 308);
  }

  // Block suspicious activity (regex taraması yalnızca API rotalarında çalışır)
  if (pathname.startsWith('/api') && detectSuspiciousActivity(request)) {
    logger.error('Blocking suspicious request', 'SECURITY', { ip: clientIP, pathname });
    return new NextResponse('Forbidden', { status: 403 });
  }

  // --- Admin page routes: JWT auth ---
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !pathname.startsWith('/admin/reset-password')) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // --- Admin API routes: JWT auth (page-settings GET is public for nav) ---
  if (pathname.startsWith('/api/admin')) {
    const isPublicAdminApi =
      (pathname === '/api/admin/page-settings' || pathname.startsWith('/api/admin/page-settings/')) &&
      request.method === 'GET';

    if (!isPublicAdminApi) {
      const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
      if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (token.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }
  }

  // --- Rate limiting (strict for auth endpoints) ---
  const rateLimitType = getRateLimitType(pathname);
  const isAuthEndpoint = ['LOGIN', 'REGISTER', 'PASSWORD_RESET', 'AUTH'].includes(rateLimitType);
  // Only state-changing requests consume the auth buckets; otherwise a few
  // page refreshes / redirects on /admin/login would lock the user out.
  const consumesAuthBudget = isAuthEndpoint && request.method !== 'GET' && request.method !== 'HEAD';
  let rateLimitResult = { allowed: true, remaining: 1000, resetTime: Date.now() + 60000 };

  if (consumesAuthBudget && process.env.NODE_ENV !== 'development') {
    rateLimitResult = rateLimit(clientIP, rateLimitType);
    if (!rateLimitResult.allowed) {
      const resp = new NextResponse('Too Many Requests', { status: 429 });
      resp.headers.set('Retry-After', Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString());
      return SecurityHeaders.apply(resp);
    }
  }

  // --- i18n: kaldırılan İspanyolca adresler kalıcı olarak Türkçe karşılığına yönlenir ---
  if (pathname === '/es' || pathname.startsWith('/es/')) {
    const rest = pathname.slice(3).replace(/^\/noticias(?=\/|$)/, '/haberler');
    const newUrl = new URL(`/${defaultLocale}${rest}`, request.url);
    newUrl.search = request.nextUrl.search;
    return NextResponse.redirect(newUrl, 301);
  }

  // --- i18n: redirect locale-less public pages to default locale ---
  let rewriteUrl: URL | null = null;
  if (!pathname.startsWith('/api') && !pathname.startsWith('/admin')) {
    const pathnameIsMissingLocale = locales.every(
      (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
    );

    if (pathnameIsMissingLocale) {
      const locale = getLocale(request);
      const newUrl = new URL(`/${locale}${pathname === '/' ? '' : pathname}`, request.url);
      newUrl.search = request.nextUrl.search;
      return NextResponse.redirect(newUrl);
    }

    // Redirect legacy route names (e.g. /tr/noticias -> /tr/haberler)
    const segments = pathname.split('/');
    if (segments.length >= 3 && locales.includes(segments[1])) {
      const lang = segments[1];
      const routeSegment = segments[2];
      const mapping = LOCALIZED_ROUTE_MAP[lang];
      if (mapping && mapping[routeSegment]) {
        segments[2] = mapping[routeSegment];
        const newUrl = new URL(segments.join('/'), request.url);
        newUrl.search = request.nextUrl.search;
        return NextResponse.redirect(newUrl, 301);
      }

      // Dile özel bölüm adı dosya sistemindeki rotaya iç yönlendirilir (/en/news → /en/haberler)
      const target = LOCALIZED_REWRITE_MAP[lang]?.[routeSegment];
      if (target) {
        segments[2] = target;
        rewriteUrl = new URL(segments.join('/'), request.url);
        rewriteUrl.search = request.nextUrl.search;
      }
    }

    // Page access control
    const isAccessible = await checkPageAccess(pathname, request.nextUrl.origin);
    if (!isAccessible) {
      return new NextResponse(null, { status: 404 });
    }
  }

  // --- Build response with security headers ---
  const response = rewriteUrl ? NextResponse.rewrite(rewriteUrl) : NextResponse.next();

  // Set locale header for root layout to use in <html lang>
  const segments = pathname.split('/');
  const detectedLocale = segments.length >= 2 && locales.includes(segments[1]) ? segments[1] : defaultLocale;
  response.headers.set('x-locale', detectedLocale);
  if (!pathname.startsWith('/api') && !pathname.startsWith('/admin')) {
    response.headers.set('Content-Language', detectedLocale);
  }

  response.headers.set('X-RateLimit-Limit', RATE_LIMITS[rateLimitType].limit.toString());
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
  response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());

  const pageType = getPageType(pathname);
  const secureResponse = SecurityHeaders.apply(response, {
    contentSecurityPolicy: SecurityHeaders.getCSPForPage(pageType),
    // Gömülü oyunun Google girişi açılır pencereyle döner (FedCM'siz tarayıcılar): pencere bağı kopmamalı
    ...(/\/software\/gear-clash$/.test(pathname) ? { crossOriginOpenerPolicy: 'same-origin-allow-popups' } : {}),
  });

  if (pathname.startsWith('/admin')) {
    secureResponse.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    secureResponse.headers.set('Pragma', 'no-cache');
    secureResponse.headers.set('Expires', '0');
    secureResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (pathname.startsWith('/api')) {
    secureResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
    secureResponse.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  }

  if (process.env.VERCEL) {
    secureResponse.headers.set('x-deployment-platform', 'vercel');
    secureResponse.headers.set('x-vercel-region', process.env.VERCEL_REGION || 'fra1');
  }

  return secureResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|_next/data|images|uploads|favicon.ico|favicon.svg|manifest.json|robots.txt|sitemap.xml|sw.js|icons|screenshots).*)',
  ],
};

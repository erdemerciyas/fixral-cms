/**
 * Sayfa ayarları (PageSettingRow) için dil alanları — istemci + sunucu ortak.
 *
 * Satırın kendi `title` / `description` alanları Türkçedir (menü adı ve meta
 * açıklama). İngilizce karşılıklar ve iki dildeki SEO anahtar kelimeleri
 * `config.i18n` içinde tutulur:
 *   config.i18n = { tr: { keywords }, en: { title, description, keywords } }
 */

export type PageLocale = 'tr' | 'en';

export interface PageLangFields {
  title?: string;
  description?: string;
  keywords?: string[];
}

export interface PageI18n {
  tr?: Pick<PageLangFields, 'keywords'>;
  en?: PageLangFields;
}

export interface PageRowLike {
  pageId?: string;
  title?: string;
  description?: string;
  config?: unknown;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Düz metin: etiketler ve kontrol karakterleri atılır, uzunluk sınırlanır */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Anahtar kelimeler: en çok `max` (varsayılan 20) adet, her biri en çok 60 karakter, tekrar yok */
export function cleanKeywords(v: unknown, max = 20): string[] {
  const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [];
  const out: string[] = [];
  for (const k of list) {
    const s = cleanText(k, 60);
    if (s && !out.some((x) => x.toLocaleLowerCase('tr') === s.toLocaleLowerCase('tr'))) out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

/** Panelden gelen config.i18n değerini doğrular; bilinmeyen alanlar atılır */
export function sanitizePageI18n(v: unknown): PageI18n {
  const src = isObj(v) ? v : {};
  const tr = isObj(src.tr) ? src.tr : {};
  const en = isObj(src.en) ? src.en : {};
  return {
    tr: { keywords: cleanKeywords(tr.keywords) },
    en: {
      title: cleanText(en.title, 80),
      description: cleanText(en.description, 300),
      keywords: cleanKeywords(en.keywords),
    },
  };
}

export function readPageI18n(row: PageRowLike | null | undefined): PageI18n {
  const cfg = isObj(row?.config) ? (row!.config as Record<string, unknown>) : {};
  return isObj(cfg.i18n) ? (cfg.i18n as PageI18n) : {};
}

/** Menü adı: İngilizcede panelde girilen ad, yoksa verilen varsayılan */
export function pageLabel(row: PageRowLike, L: PageLocale, fallbackEn?: string): string {
  if (L === 'tr') return row.title || '';
  return readPageI18n(row).en?.title?.trim() || fallbackEn || row.title || '';
}

/** Sayfanın dildeki SEO alanları (boş olanlar undefined) */
export function pageSeo(row: PageRowLike | null | undefined, L: PageLocale): { title?: string; description?: string; keywords: string[] } {
  if (!row) return { keywords: [] };
  const i18n = readPageI18n(row);
  if (L === 'en') {
    return {
      title: i18n.en?.title?.trim() || undefined,
      description: i18n.en?.description?.trim() || undefined,
      keywords: cleanKeywords(i18n.en?.keywords),
    };
  }
  return {
    title: row.title?.trim() || undefined,
    description: row.description?.trim() || undefined,
    keywords: cleanKeywords(i18n.tr?.keywords),
  };
}

/* ------------------------------------------------------------- Site geneli SEO */

/** Site ayarları → seoConfig.en: İngilizce sayfalar için genel SEO alanları */
export interface SiteSeoEn {
  slogan?: string;
  metaTitleSuffix?: string;
  globalMetaDescription?: string;
  globalKeywords?: string[];
}

export function sanitizeSiteSeoEn(v: unknown): SiteSeoEn {
  const src = isObj(v) ? v : {};
  return {
    slogan: cleanText(src.slogan, 300),
    metaTitleSuffix: cleanText(src.metaTitleSuffix, 120),
    globalMetaDescription: cleanText(src.globalMetaDescription, 300),
    globalKeywords: cleanKeywords(src.globalKeywords, 40),
  };
}

/* ------------------------------------------------------- Panel → Sayfalar girdisi */

/**
 * Sayfa ayarı oluşturma/güncelleme gövdesini beyaz listeyle süzer: bilinmeyen
 * alanlar atılır, metinler düz metne çevrilir, yol güvenli biçimde doğrulanır,
 * config.i18n temizlenir. `partial` true ise yalnızca gönderilen alanlar döner.
 */
export function sanitizePageInput(body: unknown, partial = true): Record<string, unknown> {
  const src = isObj(body) ? body : {};
  const out: Record<string, unknown> = {};
  const has = (k: string) => !partial || k in src;
  if (has('pageId') && typeof src.pageId === 'string') out.pageId = cleanText(src.pageId, 60).replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (has('title')) out.title = cleanText(src.title, 80);
  if (has('description')) out.description = cleanText(src.description, 300);
  if (has('icon')) out.icon = cleanText(src.icon, 60).replace(/[^A-Za-z0-9]/g, '');
  if (has('path')) {
    const p = cleanText(src.path, 300);
    // Göreli yol ya da http(s) adresi; javascript:, data: vb. reddedilir
    out.path = /^(\/(?!\/)|https?:\/\/)/i.test(p) ? p : p ? `/${p.replace(/^[^a-z0-9]+/i, '')}` : '/';
  }
  for (const k of ['isActive', 'showInNavigation', 'isExternal'] as const) if (k in src && typeof src[k] === 'boolean') out[k] = src[k];
  if ('order' in src && Number.isFinite(Number(src.order))) out.order = Math.max(0, Math.min(10000, Math.trunc(Number(src.order))));
  if ('buttonText' in src) out.buttonText = cleanText(src.buttonText, 80);
  if ('buttonLink' in src) {
    const b = cleanText(src.buttonLink, 300);
    out.buttonLink = /^(\/(?!\/)|https?:\/\/|#)/i.test(b) ? b : '';
  }
  if ('config' in src) {
    const cfg = isObj(src.config) ? src.config : {};
    out.config = { i18n: sanitizePageI18n(cfg.i18n) };
  }
  return out;
}

/**
 * İçerik kayıtlarının (haber, portfolyo, hizmet) `translations` alanı için
 * sunucu tarafı beyaz liste + temizleme. Yalnızca iki harfli dil kodları (tr, en…)
 * ve hizmetlerin `_fx` yapı alanı kabul edilir; bilinmeyen alanlar atılır.
 *  - HTML alanları (content, description) sanitize-html ile temizlenir.
 *  - Diğer metinler etiketsiz düz metne çevrilir.
 */
import sanitizeHtml from 'sanitize-html'
import { cleanText } from '@/lib/page-i18n'

const HTML_OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span', 'mark', 'u', 's', 'iframe']),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'title', 'frameborder'],
    '*': ['class', 'style'],
  },
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
}

const HTML_FIELDS = new Set(['content', 'description'])
const TEXT_FIELDS: Record<string, number> = {
  title: 200, excerpt: 1000, metaTitle: 200, metaDescription: 400, lede: 2000, slug: 120,
}
const LIST_FIELDS: Record<string, [number, number]> = {
  keywords: [30, 80], tags: [30, 80], when: [12, 300], features: [30, 300],
}
const PAIR_FIELDS = new Set(['flow', 'spec'])
const HTML_MAX = 200_000

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

function cleanList(v: unknown, max: number, len: number): string[] {
  if (!Array.isArray(v)) return []
  return [...new Set(v.map((x) => cleanText(x, len)).filter(Boolean))].slice(0, max)
}

function cleanPairs(v: unknown): [string, string][] {
  if (!Array.isArray(v)) return []
  return v
    .filter((p) => Array.isArray(p))
    .map((p) => [cleanText(p[0], 200), cleanText(p[1], 1000)] as [string, string])
    .filter(([a, b]) => a || b)
    .slice(0, 12)
}

function cleanLang(v: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (!isObj(v)) return out
  for (const [k, val] of Object.entries(v)) {
    if (HTML_FIELDS.has(k)) {
      if (typeof val === 'string') out[k] = sanitizeHtml(val.slice(0, HTML_MAX), HTML_OPTIONS)
    } else if (k in TEXT_FIELDS) {
      out[k] = cleanText(val, TEXT_FIELDS[k])
    } else if (k in LIST_FIELDS) {
      out[k] = cleanList(val, ...LIST_FIELDS[k])
    } else if (PAIR_FIELDS.has(k)) {
      out[k] = cleanPairs(val)
    }
  }
  return out
}

/** Hizmet web yapı alanları (translations._fx) */
function cleanFx(v: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (!isObj(v)) return out
  const word = (x: unknown) => (typeof x === 'string' && /^[a-z0-9-]{1,40}$/i.test(x) ? x : undefined)
  if (typeof v.enabled === 'boolean') out.enabled = v.enabled
  for (const k of ['discipline', 'icon', 'viz', 'part'] as const) {
    const w = word(v[k])
    if (w) out[k] = w
  }
  if (Array.isArray(v.files)) out.files = cleanList(v.files, 12, 40)
  if (Array.isArray(v.software)) out.software = v.software.map(word).filter(Boolean).slice(0, 12)
  return out
}

/** `translations` değerini temizler; geçersizse undefined döner (alan güncellenmez). */
export function sanitizeTranslations(v: unknown): Record<string, unknown> | undefined {
  if (!isObj(v)) return undefined
  const out: Record<string, unknown> = {}
  for (const [code, val] of Object.entries(v)) {
    if (code === '_fx') out._fx = cleanFx(val)
    else if (/^[a-z]{2}$/.test(code) && isObj(val)) out[code] = cleanLang(val)
  }
  return out
}

/** İstek gövdesindeki `translations` alanını yerinde temizler */
export function withCleanTranslations<T extends Record<string, unknown>>(body: T): T {
  if (body && 'translations' in body) {
    const t = sanitizeTranslations(body.translations)
    if (t) (body as Record<string, unknown>).translations = t
    else delete (body as Record<string, unknown>).translations
  }
  return body
}

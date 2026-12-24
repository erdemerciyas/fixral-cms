/**
 * Çerez tercihi (KVKK Çerez Rehberi / ePrivacy): analitik yalnızca açık onayla çalışır,
 * varsayılan kapalıdır. Tercih cihazda (localStorage) tutulur, sunucuya gönderilmez.
 */
export const CONSENT_KEY = 'fixral-consent'
export const CONSENT_OPEN_EVENT = 'fixral-consent-open'
const CONSENT_CHANGE_EVENT = 'fixral-consent-change'
/** Tercih 6 ay sonra yeniden sorulur */
export const CONSENT_MAX_AGE_S = 180 * 24 * 60 * 60

export type ConsentStatus = 'unset' | 'granted' | 'denied'

/** localStorage kapalıysa seçim en azından sayfa ömrünce geçerli olsun */
let memory: ConsentStatus = 'unset'

export function readConsent(): ConsentStatus {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    if (!raw) return memory
    const c = JSON.parse(raw) as { analytics?: unknown; at?: unknown }
    if (typeof c.analytics !== 'boolean' || typeof c.at !== 'number') return 'unset'
    if (Date.now() - c.at > CONSENT_MAX_AGE_S * 1000) return 'unset'
    return c.analytics ? 'granted' : 'denied'
  } catch {
    return memory
  }
}

export function saveConsent(analytics: boolean) {
  memory = analytics ? 'granted' : 'denied'
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics, at: Date.now() }))
  } catch {
    // depolama kapalı: bellek içi değer kullanılır
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT))
}

export function subscribeConsent(cb: () => void) {
  window.addEventListener(CONSENT_CHANGE_EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

/** Google Analytics çerezlerini (_ga, _ga_*) alan adının her düzeyinden siler */
export function clearAnalyticsCookies() {
  const parts = window.location.hostname.split('.')
  const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)]
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim()
    if (!name.startsWith('_ga')) return
    domains.forEach((d) => { document.cookie = `${name}=; path=/; max-age=0${d}` })
  })
}

'use client'

/**
 * Çerez bildirimi ve tercih paneli. Analitik (GA/GTM) kodu yalnızca "Kabul et"
 * sonrasında yüklenir; "Reddet" ve "Kabul et" eşit görünümdedir. Analitik kimliği
 * tanımlı değilse yalnızca bilgilendirme gösterilir. Footer'daki "Çerez tercihleri"
 * `CONSENT_OPEN_EVENT` ile paneli yeniden açar.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useAppTranslations } from '@/hooks/useAppTranslations'
import { CONSENT_MAX_AGE_S, CONSENT_OPEN_EVENT, clearAnalyticsCookies, readConsent, saveConsent, subscribeConsent } from '@/lib/consent'

export default function CookieConsent({ gaId, gtmId }: { gaId?: string; gtmId?: string }) {
  const pathname = usePathname()
  const { t, locale } = useAppTranslations('consent')
  // Sunucuda/hidrasyonda null: bildirim statik HTML'e girmez, tercih yapılmışsa titremez
  const status = useSyncExternalStore(subscribeConsent, readConsent, () => null)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLElement>(null)

  useEffect(() => {
    const onOpen = () => {
      setOpen(true)
      requestAnimationFrame(() => box.current?.focus())
    }
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen)
  }, [])

  if (!status || pathname?.startsWith('/admin')) return null

  const analytics = !!(gaId || gtmId)
  const choose = (granted: boolean) => {
    const withdrawn = status === 'granted' && !granted
    saveConsent(granted)
    setOpen(false)
    if (withdrawn) {
      // Yüklenmiş ölçüm kodu bellekten ancak yenilemeyle çıkar
      if (gaId) (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = true
      clearAnalyticsCookies()
      window.location.reload()
    }
  }

  return (
    <>
      {status === 'granted' && gtmId && (
        <Script id="gtm-script" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
      {status === 'granted' && gaId && (
        <>
          <Script id="ga-gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:${CONSENT_MAX_AGE_S}});`}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
        </>
      )}
      {(open || status === 'unset') && (
        <section ref={box} tabIndex={-1} className="fx-consent public-theme public-dark" aria-labelledby="fx-consent-title">
          <h2 id="fx-consent-title">{t('title')}</h2>
          <p>{t(analytics ? 'bodyAnalytics' : 'body')}</p>
          <p className="fx-consent__links">
            <Link href={`/${locale}/cookies`}>{t('cookiesLink')}</Link>
            <Link href={`/${locale}/privacy`}>{t('privacyLink')}</Link>
          </p>
          {open && analytics && status !== 'unset' && (
            <p role="status">{t(status === 'granted' ? 'currentGranted' : 'currentDenied')}</p>
          )}
          <div className="fx-consent__actions">
            {analytics ? (
              <>
                <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => choose(false)}>{t('reject')}</button>
                <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => choose(true)}>{t('accept')}</button>
              </>
            ) : (
              <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => choose(false)}>{t('ok')}</button>
            )}
          </div>
        </section>
      )}
    </>
  )
}

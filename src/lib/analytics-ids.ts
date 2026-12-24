import { hasDatabaseUrl } from './prisma'
import { getCachedSiteSettings } from './site-settings'

/**
 * Panel → env sırasıyla geçerli Google Analytics / Tag Manager kimlikleri.
 * Layout (onaydan sonra yükleme) ve çerez/gizlilik sayfaları aynı kaynağı kullanır;
 * böylece kimlik panelden silinince hukuki metinler de kendiliğinden güncellenir.
 */
export async function getAnalyticsIds(): Promise<{ gaId?: string; gtmId?: string }> {
  let gaId: string | undefined
  let gtmId: string | undefined

  if (hasDatabaseUrl()) {
    try {
      const { analyticsConfig, analytics } = await getCachedSiteSettings()
      if (analyticsConfig?.enablePageViewTracking) {
        gaId = analyticsConfig.googleAnalyticsId || undefined
        gtmId = analyticsConfig.googleTagManagerId || undefined
      }
      if (!gaId && !gtmId && analytics?.enableAnalytics) {
        gaId = analytics.googleAnalyticsId || undefined
        gtmId = analytics.googleTagManagerId || undefined
      }
    } catch (e) {
      console.error('Analytics settings load error:', e)
    }
  }

  gaId = (gaId || process.env.NEXT_PUBLIC_GA_ID || '').trim()
  gtmId = (gtmId || process.env.NEXT_PUBLIC_GTM_ID || '').trim()
  // GTM alanına G- kimliği girilmişse (panelde böyle) aynı ölçüm iki kez yüklenmesin
  return {
    gaId: /^G-[A-Z0-9]+$/i.test(gaId) ? gaId : undefined,
    gtmId: /^GTM-[A-Z0-9]+$/i.test(gtmId) ? gtmId : undefined,
  }
}

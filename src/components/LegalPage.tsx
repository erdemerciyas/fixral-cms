import type { Metadata } from 'next'
import { Fragment } from 'react'
import PageHero from '@/components/common/PageHero'
import { toFxLocale } from '@/content/fixral'
import { LEGAL_UPDATED, getLegalDoc, type LegalBlock, type LegalPageId } from '@/content/legal'
import { getAnalyticsIds } from '@/lib/analytics-ids'
import { generateAlternates } from '@/lib/seo-utils'

async function load(page: LegalPageId, lang: string) {
  const { gaId, gtmId } = await getAnalyticsIds()
  return getLegalDoc(page, toFxLocale(lang), !!(gaId || gtmId))
}

export async function legalMetadata(page: LegalPageId, lang: string): Promise<Metadata> {
  const doc = await load(page, lang)
  return { title: `${doc.title} | Fixral`, description: doc.metaDescription, alternates: generateAlternates(`/${page}`, toFxLocale(lang)) }
}

/** Metindeki e-posta ve https adreslerini bağlantıya çevirir */
function Text({ children }: { children: string }) {
  return children.split(/(https:\/\/[^\s)]+|[\w.]+@[\w-]+\.[a-z]+)/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>
    return part.startsWith('https://')
      ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
      : <a key={i} href={`mailto:${part}`}>{part}</a>
  })
}

function Block({ block, label }: { block: LegalBlock; label: string }) {
  if (typeof block === 'string') return <p><Text>{block}</Text></p>
  if ('list' in block) return <ul>{block.list.map((x) => <li key={x}><Text>{x}</Text></li>)}</ul>
  return (
    <div className="fx-legal__table" role="region" aria-label={label}>
      <table>
        <thead><tr>{block.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{block.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default async function LegalPage({ page, lang }: { page: LegalPageId; lang: string }) {
  const L = toFxLocale(lang)
  const doc = await load(page, lang)
  const date = new Intl.DateTimeFormat(L === 'en' ? 'en-GB' : 'tr-TR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(LEGAL_UPDATED))
  return (
    <div className="min-h-dvh bg-background">
      <PageHero title={doc.title} description={doc.lede} variant="compact" />
      <section className="fx-sec fx-sec--tight">
        <div className="fx-wrap">
          <article className="public-prose">
            <p>{L === 'en' ? 'Last updated' : 'Son güncelleme'}: {date}</p>
            {doc.sections.map((s) => (
              <Fragment key={s.title}>
                <h2>{s.title}</h2>
                {s.blocks.map((b, i) => <Block key={i} block={b} label={s.title} />)}
              </Fragment>
            ))}
          </article>
        </div>
      </section>
    </div>
  )
}

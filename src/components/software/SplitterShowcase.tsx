'use client'

/**
 * Fixral 3D Splitter ürün vitrini (yazılım detay sayfasına eklenir):
 * video oynatıcı + bölümler, three.js ile 5 adımlı interaktif kullanım kılavuzu,
 * bağlantı tipleri demosu, ekran görüntüsü galerisi (lightbox), v0.5 notları,
 * canlı klavye kısayolları ve SSS. İçerik: `@/content/splitter-showcase`.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { FxSectionHead } from '@/components/fx/FxSectionHead'
import { ArrowRight, ExternalIcon } from '@/components/fx/FxIcons'
import type { GuideHandle, JointHandle } from '@/components/fx/three/splitter'
import { SPLITTER_APP, splitterShowcase, type JointKind } from '@/content/splitter-showcase'
import { toFxLocale } from '@/content/fixral'
import { useAppTranslations } from '@/hooks/useAppTranslations'
import { useLocale } from '@/hooks/useLocale'

/** Arayüz metinleri (TR / EN); içerik verisi `splitterShowcase(L)` içinde */
const T = {
  tr: {
    play: 'Videoyu oynat',
    videoEyebrow: 'Video · 5 adımda', videoTitle: 'Bir dakikada izleyin', videoPick: 'Video seçimi', chapters: 'Video bölümleri',
    volume: 'Baskı hacmi 256³ mm',
    guideEyebrow: 'Kullanım kılavuzu · interaktif', guideTitle: 'Beş adımda tablaya sığdırın',
    guideLede: 'Adımlara tıklayın ya da ok tuşlarıyla gezin; 3D sahneyi sürükleyerek döndürebilirsiniz.',
    guide3d: '3D kılavuz, adım', step: 'ADIM', prevStep: 'Önceki adım', nextStep: 'Sonraki adım', stopAuto: 'Otomatik oynatmayı durdur', playAuto: 'Adımları otomatik oynat',
    stepsLabel: 'Kullanım adımları', tip: 'İpucu', shotLead: 'Uygulamada nasıl görünür?', shotTail: 'ekran görüntüsünü büyüt',
    jointsEyebrow: 'Birleştirme şablonları', jointsTitle: 'Parçalar nasıl birleşir?', jointAnim: (n: string) => `${n} bağlantısının açılıp kapanma animasyonu`,
    noGl: '3D önizleme bu tarayıcıda açılamadı.', jointType: 'Bağlantı tipi', size: 'Ölçü', best: 'En uygun', buy: 'Satın alınacak', buyNone: 'Yok, parçayla birlikte basılır',
    galleryEyebrow: 'Ekran görüntüleri · v0.5', galleryTitle: 'Uygulamanın içinden', enlarge: 'Büyüt',
    shot: 'Ekran görüntüsü', prevImg: 'Önceki görüntü', nextImg: 'Sonraki görüntü', close: 'Kapat',
    version: 'Sürüm', whatsNew: 'Neler yeni?', keysTitle: 'Klavye kısayolları', keysHint: 'Bu sayfada da deneyin: bir tuşa basın, karşılığı yanar.',
    faqEyebrow: 'Sıkça sorulanlar', faqTitle: 'Merak edilenler', tryFree: 'Ücretsiz deneyin',
  },
  en: {
    play: 'Play video',
    videoEyebrow: 'Video · in 5 steps', videoTitle: 'Watch it in a minute', videoPick: 'Choose a video', chapters: 'Video chapters',
    volume: 'Build volume 256³ mm',
    guideEyebrow: 'User guide · interactive', guideTitle: 'Fit it on the bed in five steps',
    guideLede: 'Click the steps or use the arrow keys; drag the 3D scene to rotate it.',
    guide3d: '3D guide, step', step: 'STEP', prevStep: 'Previous step', nextStep: 'Next step', stopAuto: 'Stop autoplay', playAuto: 'Play steps automatically',
    stepsLabel: 'Usage steps', tip: 'Tip', shotLead: 'How it looks in the app:', shotTail: '— click to enlarge',
    jointsEyebrow: 'Joint templates', jointsTitle: 'How do the parts join?', jointAnim: (n: string) => `Animation of the ${n} joint opening and closing`,
    noGl: 'The 3D preview could not be opened in this browser.', jointType: 'Joint type', size: 'Size', best: 'Best for', buy: 'To buy', buyNone: 'None, printed with the part',
    galleryEyebrow: 'Screenshots · v0.5', galleryTitle: 'Inside the app', enlarge: 'Enlarge',
    shot: 'Screenshot', prevImg: 'Previous image', nextImg: 'Next image', close: 'Close',
    version: 'Version', whatsNew: 'What\'s new?', keysTitle: 'Keyboard shortcuts', keysHint: 'Try it on this page too: press a key and its entry lights up.',
    faqEyebrow: 'FAQ', faqTitle: 'Common questions', tryFree: 'Try it free',
  },
}
const useT = () => {
  const L = toFxLocale(useLocale())
  return { L, t: T[L], d: splitterShowcase(L) }
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** three.js sahnesini görünür kaba bağlar; WebGL yoksa `failed` döner. */
function useScene<T extends { dispose: () => void }>(factory: (el: HTMLDivElement) => Promise<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const handle = useRef<T | null>(null)
  const [state, setState] = useState<'idle' | 'ready' | 'failed'>('idle')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let cancelled = false
    ;(webglAvailable() ? factory(el) : Promise.reject(null))
      .then((h) => {
        if (cancelled) { h.dispose(); return }
        handle.current = h
        setState('ready')
      })
      .catch((err) => {
        if (err) console.warn('[fx] 3D sahne yüklenemedi', err)
        if (!cancelled) setState('failed')
      })
    return () => { cancelled = true; handle.current?.dispose(); handle.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { ref, handle, state }
}

/* ------------------------------------------------------------------ Video */

export function YouTubeLite({ id, title, start = 0, playing, onPlay, vertical }: { id: string; title: string; start?: number; playing: boolean; onPlay: () => void; vertical?: boolean }) {
  const { t } = useT()
  return (
    <div className={`fx-spl-player ${vertical ? 'fx-spl-player--short' : ''}`}>
      {playing ? (
        <iframe
          key={`${id}-${start}`}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1${start ? `&start=${start}` : ''}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" className="fx-spl-player__poster" onClick={onPlay} aria-label={`${t.play}: ${title}`}>
          <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes={vertical ? '200px' : '(max-width: 900px) 100vw, 800px'} />
          <span className="fx-spl-player__play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
          </span>
        </button>
      )}
    </div>
  )
}

export function SplitterVideoSection() {
  const { t, d } = useT()
  const { t: tConsent } = useAppTranslations('consent')
  const [vi, setVi] = useState(0)
  const [start, setStart] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [short, setShort] = useState<string | null>(null)
  const v = d.videos[vi]
  return (
    <section className="fx-sec fx-sec--tight" aria-labelledby="fx-spl-video">
      <div className="fx-wrap">
        <FxSectionHead id="fx-spl-video" eyebrow={t.videoEyebrow} title={t.videoTitle} />
        <div className="fx-chips fx-spl-tabs" role="group" aria-label={t.videoPick}>
          {d.videos.map((x, i) => (
            <button key={x.id} type="button" className="fx-chip" aria-pressed={i === vi} onClick={() => { setVi(i); setStart(0); setPlaying(false) }}>
              {x.tab}
            </button>
          ))}
        </div>
        <div className="fx-spl-video">
          <YouTubeLite id={v.id} title={v.title} start={start} playing={playing} onPlay={() => setPlaying(true)} />
          <aside className="fx-spl-video__side">
            <h3 className="fx-spl-video__title">{v.title}</h3>
            <p className="fx-small fx-muted">{tConsent('youtubeNote')}</p>
            <ol className="fx-spl-chapters" aria-label={t.chapters}>
              {v.chapters.map((c) => (
                <li key={c.at}>
                  <button type="button" aria-current={playing && start === c.at ? 'true' : undefined} onClick={() => { setStart(c.at); setPlaying(true) }}>
                    <span className="fx-tag">{fmtTime(c.at)}</span>
                    <span>{c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="fx-spl-shorts">
              {d.shorts.map((s) => (
                <figure key={s.id}>
                  <YouTubeLite id={s.id} title={s.title} playing={short === s.id} onPlay={() => setShort(s.id)} vertical />
                  <figcaption>{s.title}</figcaption>
                </figure>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Kullanım kılavuzu */

const STEP_MS = 7000

function SplitterGuide({ openShot }: { openShot: (key: string) => void }) {
  const { t, d } = useT()
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const section = useRef<HTMLElement>(null)
  const { ref, handle, state } = useScene<GuideHandle>(async (el) => {
    const m = await import('@/components/fx/three/splitter')
    return m.createSplitterGuide(el, { height: '412 mm', volume: t.volume })
  })
  const n = d.steps.length
  useEffect(() => { handle.current?.setStep(step) }, [step, state, handle])
  // Otomatik oynatma bölüm ilk kez görünür olunca başlar (reduced-motion'da hiç başlamaz)
  useEffect(() => {
    const el = section.current
    if (!el || reducedMotion()) return
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return
      setAuto(true)
      io.disconnect()
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto) return
    const id = window.setTimeout(() => setStep((s) => (s + 1) % n), STEP_MS)
    return () => window.clearTimeout(id)
  }, [auto, step, n])

  const go = (i: number, focus = false) => {
    const next = (i + n) % n
    setStep(next)
    setAuto(false)
    if (focus) tabs.current[next]?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(step + 1, true) }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(step - 1, true) }
    else if (e.key === 'Home') { e.preventDefault(); go(0, true) }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1, true) }
  }
  const s = d.steps[step]
  const shot = d.shots.find((x) => x.key === s.shot)

  return (
    <section ref={section} className="fx-sec fx-spl-guide public-theme public-dark" aria-labelledby="fx-spl-guide">
      <div className="fx-wrap">
        <FxSectionHead
          id="fx-spl-guide"
          eyebrow={t.guideEyebrow}
          title={t.guideTitle}
          aside={<p className="fx-muted fx-spl-guide__lede">{t.guideLede}</p>}
        />
        <div className="fx-spl-guide__grid">
          <div className="fx-spl-stage" data-state={state}>
            <div ref={ref} className="fx-spl-stage__canvas" role="img" aria-label={`${t.guide3d} ${step + 1}: ${s.title}. ${s.short}.`} />
            {state === 'failed' && shot && (
              <Image src={shot.src} alt={shot.caption} fill sizes="(max-width: 1000px) 100vw, 760px" className="fx-spl-stage__fallback" />
            )}
            <div className="fx-spl-stage__hud" aria-hidden="true">
              <span>{t.step} {step + 1} / {n}</span>
              <span>{s.short}</span>
            </div>
            <div className="fx-spl-stage__ctrl">
              <button type="button" className="fx-spl-icon" onClick={() => go(step - 1)} aria-label={t.prevStep}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={() => setAuto((a) => !a)} aria-pressed={auto} aria-label={auto ? t.stopAuto : t.playAuto}>
                {auto
                  ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
                  : <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>}
              </button>
              <button type="button" className="fx-spl-icon" onClick={() => go(step + 1)} aria-label={t.nextStep}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              {auto && <span className="fx-spl-progress" key={step} aria-hidden="true" />}
            </div>
          </div>

          <div className="fx-spl-guide__side">
            <div className="fx-spl-steps" role="tablist" aria-label={t.stepsLabel} aria-orientation="vertical">
              {d.steps.map((x, i) => (
                <button
                  key={x.key}
                  ref={(b) => { tabs.current[i] = b }}
                  type="button"
                  role="tab"
                  id={`fx-spl-tab-${x.key}`}
                  aria-selected={i === step}
                  aria-controls="fx-spl-panel"
                  tabIndex={i === step ? 0 : -1}
                  className="fx-spl-steps__btn"
                  onClick={() => go(i)}
                  onKeyDown={onKey}
                >
                  <span className="fx-spl-steps__n">{i + 1}</span>
                  <span><b>{x.title}</b><small>{x.short}</small></span>
                </button>
              ))}
            </div>
            <div className="fx-spl-panel" role="tabpanel" id="fx-spl-panel" aria-labelledby={`fx-spl-tab-${s.key}`} tabIndex={0}>
              <p>{s.body}</p>
              <ul className="fx-spl-panel__list">
                {s.actions.map((a) => <li key={a}>{a}</li>)}
              </ul>
              <p className="fx-spl-panel__tip"><b>{t.tip}</b> {s.tip}</p>
              {shot && (
                <button type="button" className="fx-spl-panel__shot" onClick={() => openShot(shot.key)}>
                  <Image src={shot.src} alt="" width={160} height={Math.round((160 * shot.h) / shot.w)} />
                  <span>{t.shotLead} <b>{shot.title}</b> {t.shotTail}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Bağlantılar */

function SplitterJoints() {
  const { t, d } = useT()
  const [kind, setKind] = useState<JointKind>('pyramid')
  const { ref, handle, state } = useScene<JointHandle>(async (el) => {
    const m = await import('@/components/fx/three/splitter')
    return m.createJointDemo(el, 'pyramid')
  })
  useEffect(() => { handle.current?.setJoint(kind) }, [kind, handle])
  const j = d.joints.find((x) => x.kind === kind)!
  return (
    <section className="fx-sec fx-sec--alt" aria-labelledby="fx-spl-joints">
      <div className="fx-wrap">
        <FxSectionHead id="fx-spl-joints" eyebrow={t.jointsEyebrow} title={t.jointsTitle} />
        <div className="fx-spl-joints">
          <div className="fx-spl-joints__stage" data-state={state}>
            <div ref={ref} className="fx-spl-stage__canvas" role="img" aria-label={t.jointAnim(j.name)} />
            {state === 'failed' && <p className="fx-spl-joints__nogl">{t.noGl}</p>}
          </div>
          <div className="fx-spl-joints__side">
            <div className="fx-chips" role="group" aria-label={t.jointType}>
              {d.joints.map((x) => (
                <button key={x.kind} type="button" className="fx-chip" aria-pressed={x.kind === kind} onClick={() => setKind(x.kind)}>{x.name}</button>
              ))}
            </div>
            <div className="fx-spl-joint" aria-live="polite">
              <h3>{j.name}</h3>
              <p>{j.body}</p>
              <dl className="fx-spec">
                <div className="fx-spec__row"><dt>{t.size}</dt><dd>{j.size}</dd></div>
                <div className="fx-spec__row"><dt>{t.best}</dt><dd>{j.best}</dd></div>
                <div className="fx-spec__row"><dt>{t.buy}</dt><dd>{j.buy ?? t.buyNone}</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------- Galeri */

function SplitterGallery({ openShot }: { openShot: (key: string) => void }) {
  const { t, d } = useT()
  return (
    <section className="fx-sec" aria-labelledby="fx-spl-gallery">
      <div className="fx-wrap">
        <FxSectionHead id="fx-spl-gallery" eyebrow={t.galleryEyebrow} title={t.galleryTitle} />
        <ul className="fx-spl-gallery">
          {d.shots.map((s) => (
            <li key={s.key}>
              <button type="button" onClick={() => openShot(s.key)} aria-label={`${t.enlarge}: ${s.title}`}>
                <Image src={s.src} alt={s.caption} width={s.w} height={s.h} sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 25vw" />
              </button>
              <p><b>{s.title}</b> {s.caption}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Lightbox({ index, onClose, onMove }: { index: number | null; onClose: () => void; onMove: (d: number) => void }) {
  const { t, d: data } = useT()
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (index !== null && !d.open) d.showModal()
    if (index === null && d.open) d.close()
  }, [index])
  // Ok tuşlarıyla gezinme; arka plana (dialog'un kendisine) tıklayınca kapanır
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    const onClick = (e: MouseEvent) => { if (e.target === d) onClose() }
    d.addEventListener('keydown', onKey)
    d.addEventListener('click', onClick)
    return () => { d.removeEventListener('keydown', onKey); d.removeEventListener('click', onClick) }
  }, [onMove, onClose])
  const s = index !== null ? data.shots[index] : null
  return (
    <dialog ref={dlg} className="fx-spl-lightbox" aria-label={s ? s.title : t.shot} onClose={onClose}>
      {s && (
        <figure>
          <Image src={s.src} alt={s.caption} width={s.w} height={s.h} sizes="96vw" />
          <figcaption>
            <span className="fx-tag">{(index ?? 0) + 1} / {data.shots.length}</span>
            <span><b>{s.title}</b> {s.caption}</span>
            <span className="fx-spl-lightbox__nav">
              <button type="button" className="fx-spl-icon" onClick={() => onMove(-1)} aria-label={t.prevImg}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={() => onMove(1)} aria-label={t.nextImg}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              <button type="button" className="fx-spl-icon" onClick={onClose} aria-label={t.close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </span>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}

/* ------------------------------------------------------- v0.5 ve kısayollar */

function SplitterRelease() {
  const { t, d } = useT()
  const [hit, setHit] = useState<string | null>(null)
  useEffect(() => {
    const keys = new Map(d.keys.map(([k]) => [k.toLowerCase(), k]))
    let timer = 0
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const k = keys.get(e.key.toLowerCase())
      // Enter düğme/bağlantı etkinleştirmesi; yalnız sayfa gövdesindeyken gösterilir
      if (!k || (k === 'Enter' && t && t !== document.body)) return
      setHit(k)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setHit(null), 1400)
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer) }
  }, [d.keys])
  const active = d.keys.find(([k]) => k === hit)
  return (
    <section className="fx-sec fx-sec--alt" aria-labelledby="fx-spl-release">
      <div className="fx-wrap">
        <FxSectionHead id="fx-spl-release" eyebrow={`${t.version} ${d.release.version} · ${d.release.date}`} title={t.whatsNew} />
        <div className="fx-spl-release">
          <div className="fx-feat fx-spl-release__list">
            {d.release.items.map(([a, b]) => (
              <div key={a} className="fx-feat__item"><h3>{a}</h3><p>{b}</p></div>
            ))}
          </div>
          <div className="fx-spl-keys">
            <h3>{t.keysTitle}</h3>
            <p className="fx-muted">{t.keysHint}</p>
            <ul>
              {d.keys.map(([k, desc]) => (
                <li key={k} data-hit={hit === k ? 'true' : undefined}>
                  <kbd>{k}</kbd><span>{desc}</span>
                </li>
              ))}
            </ul>
            <p className="fx-spl-keys__live" aria-live="polite">{active ? `${active[0]}: ${active[1]}` : ' '}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- SSS */

function SplitterFaq() {
  const { t, d } = useT()
  return (
    <section className="fx-sec" aria-labelledby="fx-spl-faq">
      <div className="fx-wrap fx-spl-faq">
        <div className="fx-spl-faq__head">
          <FxSectionHead id="fx-spl-faq" eyebrow={t.faqEyebrow} title={t.faqTitle} />
          <a className="fx-btn fx-btn--primary" href={SPLITTER_APP} target="_blank" rel="noopener noreferrer">
            {t.tryFree} <ExternalIcon />
          </a>
        </div>
        <div className="fx-spl-faq__list">
          {d.faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}<ArrowRight /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- Vitrin */

export function SplitterShowcase() {
  const { d } = useT()
  const [shot, setShot] = useState<number | null>(null)
  const shots = d.shots
  const openShot = useCallback((key: string) => {
    const i = shots.findIndex((s) => s.key === key)
    if (i >= 0) setShot(i)
  }, [shots])
  const close = useCallback(() => setShot(null), [])
  const move = useCallback((delta: number) => setShot((i) => (i === null ? i : (i + delta + shots.length) % shots.length)), [shots.length])
  return (
    <>
      <SplitterGuide openShot={openShot} />
      <SplitterJoints />
      <SplitterGallery openShot={openShot} />
      <SplitterRelease />
      <SplitterFaq />
      <Lightbox index={shot} onClose={close} onMove={move} />
    </>
  )
}

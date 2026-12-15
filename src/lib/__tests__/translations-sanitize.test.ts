// sanitize-html'in ESM bağımlılığı Jest'te çözülmediği için yerine işaretleyici bir sahte kullanılır
jest.mock('sanitize-html', () => Object.assign((html: string) => `[clean]${html}`, { defaults: { allowedTags: [], allowedAttributes: {} } }))

import { sanitizeTranslations, withCleanTranslations } from '../translations-sanitize'

describe('sanitizeTranslations', () => {
  it('yalnız dil kodlarını ve _fx alanını tutar, bilinmeyen alanları atar', () => {
    const out = sanitizeTranslations({ tr: { title: 'A' }, en: { title: 'B', evil: 1 }, $where: { x: 1 }, english: { title: 'x' } })
    expect(Object.keys(out!)).toEqual(['tr', 'en'])
    expect(out!.en).toEqual({ title: 'B' })
  })

  it('HTML alanlarını temizler, düz metinlerden etiketleri söker', () => {
    const out = sanitizeTranslations({
      en: {
        title: '<b>Hi</b> there',
        content: '<p onclick="x()">A</p><script>alert(1)</script><a href="javascript:alert(1)">l</a>',
        keywords: ['a', 'a', '<i>b</i>', 5],
        flow: [['Scan', 'Point cloud'], ['', '']],
      },
    })!.en as Record<string, unknown>
    expect(out.title).toBe('Hi there')
    expect(String(out.content).startsWith('[clean]')).toBe(true)
    expect(out.keywords).toEqual(['a', 'b'])
    expect(out.flow).toEqual([['Scan', 'Point cloud']])
  })

  it('_fx yapı alanlarını tip kontrolüyle tutar', () => {
    const out = sanitizeTranslations({ _fx: { enabled: true, icon: 'cnc', discipline: '<x>', software: ['fixral-cnc', '<bad>'], other: 1 } })
    expect(out!._fx).toEqual({ enabled: true, icon: 'cnc', software: ['fixral-cnc'] })
  })

  it('geçersiz translations değerini gövdeden çıkarır', () => {
    expect(withCleanTranslations({ title: 'x', translations: 'bad' })).toEqual({ title: 'x' })
  })
})

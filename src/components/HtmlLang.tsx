'use client';

import { useEffect } from 'react';

/**
 * <html lang> özniteliğini sayfanın diline eşitler. Root layout statik kalsın
 * (ISR) diye lang orada sabit 'tr'; İngilizce sayfada ilk boyamadan önce satır içi
 * betik, istemci tarafı dil geçişlerinde bu efekt değeri günceller.
 */
export default function HtmlLang({ lang }: { lang: 'tr' | 'en' }) {
  useEffect(() => {
    if (document.documentElement.lang !== lang) document.documentElement.lang = lang;
  }, [lang]);

  return lang === 'tr' ? null : (
    <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)}` }} />
  );
}

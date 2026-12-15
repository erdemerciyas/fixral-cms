'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, Check, X, Plus, AlertCircle, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { seoDefaults } from '@/models/_factory';

const EN_DEFAULTS: SiteSeoEnForm = { ...seoDefaults.seoConfig.en, globalKeywords: [...seoDefaults.seoConfig.en.globalKeywords] };

interface ISeoConfig {
  metaTitleSuffix: string;
  globalMetaDescription: string;
  globalKeywords: string[];
  enableSchemaMarkup: boolean;
  enableOpenGraph: boolean;
  enableTwitterCards: boolean;
  /** İngilizce sayfalar (/en) için genel SEO alanları */
  en: SiteSeoEnForm;
}

interface SiteSeoEnForm {
  slogan: string;
  metaTitleSuffix: string;
  globalMetaDescription: string;
  globalKeywords: string[];
}

const DEFAULT_CONFIG: ISeoConfig = {
  ...seoDefaults.seoConfig,
  enableSchemaMarkup: true,
  enableOpenGraph: true,
  enableTwitterCards: true,
};

export default function AdminSeoPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<ISeoConfig>(DEFAULT_CONFIG);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [enKeywordInput, setEnKeywordInput] = useState('');

  const setEn = <K extends keyof SiteSeoEnForm>(k: K, v: SiteSeoEnForm[K]) =>
    setConfig((prev) => ({ ...prev, en: { ...prev.en, [k]: v } }));

  const addEnKeyword = () => {
    const add = enKeywordInput.split(',').map((k) => k.trim()).filter((k) => k && !config.en.globalKeywords.includes(k));
    if (add.length) setEn('globalKeywords', [...config.en.globalKeywords, ...add]);
    setEnKeywordInput('');
  };

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/site-settings');
      if (res.ok) {
        const data = await res.json();
        if (data.seoConfig) {
          const saved = data.seoConfig;
          setConfig({
            ...DEFAULT_CONFIG,
            ...saved,
            // Boş kayıtlı alanlar önerilen içerikle doldurulur
            metaTitleSuffix: saved.metaTitleSuffix?.trim() ? saved.metaTitleSuffix : DEFAULT_CONFIG.metaTitleSuffix,
            globalMetaDescription: saved.globalMetaDescription?.trim() ? saved.globalMetaDescription : DEFAULT_CONFIG.globalMetaDescription,
            globalKeywords: saved.globalKeywords?.length ? saved.globalKeywords : DEFAULT_CONFIG.globalKeywords,
            en: {
              slogan: saved.en?.slogan?.trim() ? saved.en.slogan : EN_DEFAULTS.slogan,
              metaTitleSuffix: saved.en?.metaTitleSuffix?.trim() ? saved.en.metaTitleSuffix : EN_DEFAULTS.metaTitleSuffix,
              globalMetaDescription: saved.en?.globalMetaDescription?.trim() ? saved.en.globalMetaDescription : EN_DEFAULTS.globalMetaDescription,
              globalKeywords: saved.en?.globalKeywords?.length ? saved.en.globalKeywords : EN_DEFAULTS.globalKeywords,
            },
          });
        }
      }
    } catch (err) {
      console.error('SEO ayarları yüklenirken hata:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seoConfig: config }),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'SEO ayarları başarıyla kaydedildi!' });
      } else {
        throw new Error('Kaydetme başarısız');
      }
    } catch {
      setMessage({ type: 'error', text: 'SEO ayarları kaydedilirken bir hata oluştu.' });
    } finally {
      setSaving(false);
    }
  };

  const addKeyword = () => {
    const trimmed = keywordInput.trim();
    if (!trimmed) return;

    const newKeywords = trimmed
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k && !config.globalKeywords.includes(k));

    if (newKeywords.length > 0) {
      setConfig((prev) => ({
        ...prev,
        globalKeywords: [...prev.globalKeywords, ...newKeywords],
      }));
    }
    setKeywordInput('');
  };

  const removeKeyword = (keyword: string) => {
    setConfig((prev) => ({
      ...prev,
      globalKeywords: prev.globalKeywords.filter((k) => k !== keyword),
    }));
  };

  const handleKeywordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  };

  const applySuggested = () => {
    setConfig((prev) => ({
      ...prev,
      metaTitleSuffix: DEFAULT_CONFIG.metaTitleSuffix,
      globalMetaDescription: DEFAULT_CONFIG.globalMetaDescription,
      globalKeywords: DEFAULT_CONFIG.globalKeywords,
      en: { ...EN_DEFAULTS, globalKeywords: [...EN_DEFAULTS.globalKeywords] },
    }));
    setMessage({ type: 'success', text: 'Önerilen SEO içeriği (Türkçe + İngilizce) uygulandı. Kalıcı olması için kaydedin.' });
  };

  const toggleField = (field: keyof ISeoConfig) => {
    setConfig((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Search className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">SEO Ayarları</h1>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Arama motoru optimizasyonu ve meta etiket yapılandırması
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={applySuggested}
            className="px-4 py-2.5 border border-border text-foreground font-medium rounded-xl hover:bg-muted transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Önerileni Uygula
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                Kaydet
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            message.type === 'success'
              ? 'bg-success/10 border-success/30 text-success'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      {/* Meta Tags Section */}
      <div className="bg-card rounded-xl shadow-xs border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-info/15 flex items-center justify-center">
            <Search className="w-5 h-5 text-info" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Meta Etiketleri</h2>
            <p className="text-sm text-muted-foreground">
              Sayfa başlıkları ve açıklamaları için varsayılan değerler
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Meta Başlık Eki (Suffix)
            </label>
            <input
              type="text"
              value={config.metaTitleSuffix}
              onChange={(e) => setConfig((prev) => ({ ...prev, metaTitleSuffix: e.target.value }))}
              className="w-full px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow"
              placeholder={seoDefaults.seoConfig.metaTitleSuffix}
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              Site adının sonuna eklenerek ana sayfa başlığını oluşturur. Önizleme: &quot;FIXRAL{config.metaTitleSuffix}&quot;
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Genel Meta Açıklama
            </label>
            <textarea
              value={config.globalMetaDescription}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, globalMetaDescription: e.target.value }))
              }
              rows={3}
              className="w-full px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow resize-none"
              placeholder="Sitenizin genel açıklamasını girin..."
            />
            <div className="flex justify-between mt-1.5">
              <p className="text-xs text-muted-foreground">
                Özel açıklaması olmayan sayfalar için kullanılır
              </p>
              <span
                className={`text-xs ${
                  config.globalMetaDescription.length > 160
                    ? 'text-warning'
                    : 'text-muted-foreground'
                }`}
              >
                {config.globalMetaDescription.length}/160
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Keywords Section */}
      <div className="bg-card rounded-xl shadow-xs border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-primary font-bold text-sm">#</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Anahtar Kelimeler</h2>
            <p className="text-sm text-muted-foreground">
              Site genelinde kullanılacak anahtar kelimeler
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={handleKeywordKeyDown}
              className="flex-1 px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow"
              placeholder="Anahtar kelime ekleyin (virgülle ayırarak birden fazla ekleyebilirsiniz)"
            />
            <button
              onClick={addKeyword}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5 text-sm font-medium shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </div>

          {config.globalKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {config.globalKeywords.map((keyword) => (
                <span
                  key={keyword}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted text-foreground rounded-lg text-sm border border-border"
                >
                  {keyword}
                  <button
                    onClick={() => removeKeyword(keyword)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              Henüz anahtar kelime eklenmedi.
            </p>
          )}
        </div>
      </div>

      {/* English (/en) Section */}
      <div className="bg-card rounded-xl shadow-xs border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-primary font-bold text-xs">EN</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">İngilizce (/en)</h2>
            <p className="text-sm text-muted-foreground">
              İngilizce sayfaların anasayfa başlığı, genel açıklaması ve anahtar kelimeleri
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="seo-en-slogan" className="block text-sm font-medium text-foreground mb-1.5">Slogan (EN)</label>
            <input
              id="seo-en-slogan"
              type="text"
              value={config.en.slogan}
              onChange={(e) => setEn('slogan', e.target.value)}
              maxLength={300}
              className="w-full px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow"
              placeholder={EN_DEFAULTS.slogan}
            />
          </div>
          <div>
            <label htmlFor="seo-en-suffix" className="block text-sm font-medium text-foreground mb-1.5">Meta Başlık Eki (EN)</label>
            <input
              id="seo-en-suffix"
              type="text"
              value={config.en.metaTitleSuffix}
              onChange={(e) => setEn('metaTitleSuffix', e.target.value)}
              maxLength={120}
              className="w-full px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow"
              placeholder={EN_DEFAULTS.metaTitleSuffix}
            />
            <p className="text-xs text-muted-foreground mt-1.5">Önizleme: &quot;FIXRAL{config.en.metaTitleSuffix}&quot;</p>
          </div>
          <div>
            <label htmlFor="seo-en-desc" className="block text-sm font-medium text-foreground mb-1.5">Genel Meta Açıklama (EN)</label>
            <textarea
              id="seo-en-desc"
              value={config.en.globalMetaDescription}
              onChange={(e) => setEn('globalMetaDescription', e.target.value)}
              rows={3}
              maxLength={300}
              className="w-full px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow resize-none"
            />
            <div className="flex justify-end mt-1.5">
              <span className={`text-xs ${config.en.globalMetaDescription.length > 160 ? 'text-warning' : 'text-muted-foreground'}`}>
                {config.en.globalMetaDescription.length}/160
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <label htmlFor="seo-en-kw" className="block text-sm font-medium text-foreground">Anahtar Kelimeler (EN)</label>
            <div className="flex gap-2">
              <input
                id="seo-en-kw"
                type="text"
                value={enKeywordInput}
                onChange={(e) => setEnKeywordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addEnKeyword(); } }}
                className="flex-1 px-3 py-2 bg-transparent border border-input rounded-lg text-foreground text-sm focus:ring-2 focus:ring-ring focus:border-transparent outline-hidden transition-shadow"
                placeholder="English keyword (virgülle birden fazla)"
              />
              <button
                type="button"
                onClick={addEnKeyword}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5 text-sm font-medium shrink-0"
              >
                <Plus className="w-4 h-4" />
                Ekle
              </button>
            </div>
            {config.en.globalKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {config.en.globalKeywords.map((keyword) => (
                  <span key={keyword} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted text-foreground rounded-lg text-sm border border-border">
                    {keyword}
                    <button
                      type="button"
                      aria-label={`${keyword} kaldır`}
                      onClick={() => setEn('globalKeywords', config.en.globalKeywords.filter((k) => k !== keyword))}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">Henüz İngilizce anahtar kelime eklenmedi.</p>
            )}
          </div>
        </div>
      </div>

      {/* Structured Data & Social Section */}
      <div className="bg-card rounded-xl shadow-xs border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-success/15 flex items-center justify-center">
            <span className="text-success font-bold text-base">{ }</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Yapılandırılmış Veri & Sosyal</h2>
            <p className="text-sm text-muted-foreground">
              Schema markup ve sosyal medya etiketleri
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Schema Markup */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <span className="font-medium text-foreground">Schema Markup</span>
              <p className="text-xs text-muted-foreground mt-0.5">
                Arama motorlarının içeriğinizi daha iyi anlaması için JSON-LD yapılandırılmış veri
              </p>
            </div>
            <button
              onClick={() => toggleField('enableSchemaMarkup')}
              className={`w-12 h-6 rounded-full relative transition-colors shrink-0 ${
                config.enableSchemaMarkup ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-card rounded-full transition-transform ${
                  config.enableSchemaMarkup ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* Open Graph */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <span className="font-medium text-foreground">Open Graph</span>
              <p className="text-xs text-muted-foreground mt-0.5">
                Facebook, LinkedIn ve diğer platformlarda paylaşım önizlemeleri
              </p>
            </div>
            <button
              onClick={() => toggleField('enableOpenGraph')}
              className={`w-12 h-6 rounded-full relative transition-colors shrink-0 ${
                config.enableOpenGraph ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-card rounded-full transition-transform ${
                  config.enableOpenGraph ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* Twitter Cards */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <span className="font-medium text-foreground">Twitter Cards</span>
              <p className="text-xs text-muted-foreground mt-0.5">
                X (Twitter) üzerinde zengin paylaşım kartları
              </p>
            </div>
            <button
              onClick={() => toggleField('enableTwitterCards')}
              className={`w-12 h-6 rounded-full relative transition-colors shrink-0 ${
                config.enableTwitterCards ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-card rounded-full transition-transform ${
                  config.enableTwitterCards ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Save */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-8 py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <Check className="w-5 h-5" />
              Değişiklikleri Kaydet
            </>
          )}
        </button>
      </div>
    </div>
  );
}

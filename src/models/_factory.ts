type AnyObj = Record<string, any>;

// Önerilen SEO içeriği — admin formları boş alanlarda bu değerleri kullanır.
// Konumlandırma: tersine mühendislik dahil mühendislik + yazılım + oyun + interaktif 3D işler.
const seoDescription =
  'Tersine mühendislik ve 3D taramadan yazılım, oyun geliştirme ve interaktif 3D projelere: FIXRAL fikri çalışan ürüne dönüştüren mühendislik stüdyosu.';

export const seoDefaults = {
  siteName: 'FIXRAL',
  siteUrl: 'https://www.fixral.com',
  slogan:
    'Tersine mühendislikten oyun geliştirmeye: 3D tarama, CAD, 3D baskı, CNC, yazılım, mobil oyun ve interaktif 3D projeler tek stüdyoda.',
  description:
    'FIXRAL; parçaları tarayıp ölçülü CAD modeline çeviren, baskı, CNC ya da elektronik kartla üreten, bunun yanında tarayıcı tabanlı yazılımlar, mobil oyunlar ve interaktif 3D deneyimler geliştiren bir mühendislik ve yazılım stüdyosudur.',
  seo: {
    metaTitle: 'FIXRAL | Tersine Mühendislik, Yazılım, Oyun ve 3D Projeler',
    metaDescription: seoDescription,
    keywords: ['FIXRAL', 'mühendislik stüdyosu', 'yazılım ve oyun geliştirme'],
  },
  seoConfig: {
    metaTitleSuffix: ' | Tersine Mühendislik, Yazılım, Oyun ve 3D Projeler',
    globalMetaDescription: seoDescription,
    globalKeywords: [
      'tersine mühendislik',
      '3D tarama',
      '3D tarama hizmeti',
      'CAD modelleme',
      '3D modelleme',
      '3D model tasarımı',
      '3D baskı',
      'CNC işleme',
      'prototipleme',
      'yedek parça üretimi',
      'oyun geliştirme',
      'mobil oyun geliştirme',
      'indie oyun stüdyosu',
      'yazılım geliştirme',
      'web uygulaması geliştirme',
      'tarayıcı tabanlı yazılım',
      'interaktif 3D',
      'interaktif web deneyimi',
      'WebGL 3D',
      '3D görselleştirme',
      'simülasyon yazılımı',
      'CAD/CAM yazılımı',
      'otomotiv teknolojileri',
      'ECU çözümleri',
      'PCB tasarımı',
      'gömülü sistem',
    ],
    /** İngilizce sayfalar (/en) için önerilen içerik — panel → SEO → İngilizce */
    en: {
      slogan:
        'From reverse engineering to game development: 3D scanning, CAD, 3D printing, CNC, software, mobile games and interactive 3D projects in one studio.',
      metaTitleSuffix: ' | Reverse Engineering, Software, Games and 3D Projects',
      globalMetaDescription:
        'From reverse engineering and 3D scanning to software, game development and interactive 3D projects: FIXRAL is the engineering studio that turns ideas into working products.',
      globalKeywords: [
        'reverse engineering',
        '3D scanning',
        '3D scanning service',
        'CAD modeling',
        '3D modeling',
        '3D model design',
        '3D printing',
        'CNC machining',
        'prototyping',
        'spare part manufacturing',
        'game development',
        'mobile game development',
        'indie game studio',
        'software development',
        'web application development',
        'browser-based software',
        'interactive 3D',
        'interactive web experience',
        'WebGL 3D',
        '3D visualization',
        'simulation software',
        'CAD/CAM software',
        'automotive technologies',
        'ECU solutions',
        'PCB design',
        'embedded systems',
      ],
    },
  },
};

export const defaultSiteSettings: AnyObj = {
  logo: { url: '', alt: 'FIXRAL', width: 200, height: 60 },
  siteName: seoDefaults.siteName,
  logoText: '',
  slogan: seoDefaults.slogan,
  description: seoDefaults.description,
  colors: { primary: '#003450', secondary: '#075985', accent: '#0369a1' },
  socialMedia: { linkedin: '', twitter: '', github: '', instagram: '' },
  seo: seoDefaults.seo,
  contact: { email: '', phone: '', address: '' },
  siteUrl: seoDefaults.siteUrl,
  timezone: 'Europe/Istanbul',
  language: 'tr',
  favicon: '',
  maintenanceMode: false,
  allowRegistration: true,
  enableComments: true,
  analytics: {
    googleAnalyticsId: '',
    googleTagManagerId: '',
    googleSiteVerification: '',
    enableAnalytics: false,
  },
  system: { maxUploadSize: 10 },
  seoConfig: {
    ...seoDefaults.seoConfig,
    enableSchemaMarkup: true,
    enableOpenGraph: true,
    enableTwitterCards: true,
  },
  analyticsConfig: {
    googleAnalyticsId: '',
    googleTagManagerId: '',
    googleSiteVerification: '',
    enablePageViewTracking: true,
  },
  socialMediaConfig: {
    twitter: '',
    instagram: '',
    linkedin: '',
    github: '',
    facebook: '',
    youtube: '',
    enableSharing: true,
    showShareCount: false,
  },
  isActive: true,
};

export const defaultFooterSettings: AnyObj = {
  mainDescription:
    'Mühendislik ve teknoloji alanında yenilikçi çözümler sunarak projelerinizi hayata geçiriyoruz.',
  contactInfo: {
    email: 'erdem.erciyas@gmail.com',
    phone: '+90 (500) 123 45 67',
    address: 'Teknoloji Vadisi, Ankara, Türkiye',
  },
  quickLinks: [
    { title: 'Anasayfa', url: '/', isExternal: false },
    { title: 'Hizmetler', url: '/services', isExternal: false },
    { title: 'Projeler', url: '/portfolio', isExternal: false },
    { title: 'İletişim', url: '/contact', isExternal: false },
  ],
  socialLinks: {
    linkedin: '',
    twitter: '',
    instagram: '',
    facebook: '',
    github: '',
    youtube: '',
  },
  copyrightInfo: {
    companyName: 'FIXRAL',
    year: new Date().getFullYear(),
    additionalText: 'Tum Haklari Saklidir.',
  },
  developerInfo: {
    name: 'Erdem Erciyas',
    website: 'https://www.erdemerciyas.com.tr',
    companyName: 'Erciyas Engineering',
  },
  visibility: {
    showQuickLinks: true,
    showSocialLinks: true,
    showContactInfo: true,
    showDeveloperInfo: true,
  },
  theme: {
    backgroundColor: 'bg-slate-800',
    textColor: 'text-slate-300',
    accentColor: 'text-brand-primary-400',
  },
};

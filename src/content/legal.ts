/**
 * Çerez Politikası ve KVKK Aydınlatma Metni (TR/EN).
 * Metin sitenin gerçekte yaptığını anlatır (Aydınlatma Tebliği m.5/1-j: eksik veya
 * yanıltıcı bilgi olamaz). Yeni bir servis, çerez ya da form alanı eklenirse burası ve
 * LEGAL_UPDATED birlikte güncellenmelidir.
 */
export const LEGAL_UPDATED = '2026-12-24'
export const LEGAL_CONTROLLER = 'Erdem Erciyas'
export const LEGAL_EMAIL = 'fixral3d@gmail.com'

export type LegalPageId = 'privacy' | 'cookies'
type Lang = 'tr' | 'en'
export type LegalBlock = string | { list: string[] } | { head: string[]; rows: string[][] }
export interface LegalDoc {
  title: string
  lede: string
  metaDescription: string
  sections: { title: string; blocks: LegalBlock[] }[]
}

const privacyTr = (analytics: boolean): LegalDoc => ({
  title: 'KVKK Aydınlatma Metni',
  lede: 'Bu sitede hangi kişisel verilerin, neden ve nasıl işlendiği.',
  metaDescription: 'FIXRAL sitesinde işlenen kişisel veriler, amaçları, hukuki sebepleri, aktarıldığı hizmetler ve KVKK kapsamındaki haklarınız.',
  sections: [
    {
      title: 'Kısaca',
      blocks: [
        {
          list: [
            'FIXRAL bir şirket değildir; Erdem Erciyas’ın kişisel projesidir.',
            'Verileriniz satılmaz, reklam için kullanılmaz ve profil çıkarmak için işlenmez.',
            'Siteyi gezmek için ad, e-posta veya üyelik gerekmez. Bu bilgiler yalnızca siz form doldurursanız ya da hesap açarsanız alınır.',
            analytics
              ? 'Ziyaret istatistiği yalnızca siz izin verirseniz tutulur; izni istediğiniz an geri alabilirsiniz.'
              : 'Sitede ziyaret istatistiği veya izleme aracı kullanılmaz.',
          ],
        },
      ],
    },
    {
      title: '1. Veri sorumlusu',
      blocks: [
        `6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu, gerçek kişi olarak ${LEGAL_CONTROLLER}’tır. İletişim: ${LEGAL_EMAIL}`,
      ],
    },
    {
      title: '2. İşlenen veriler, amaçlar ve hukuki sebepler',
      blocks: [
        {
          head: ['Durum', 'Veri', 'Amaç', 'Hukuki sebep (KVKK)'],
          rows: [
            ['Teklif ve iletişim formu', 'Ad, e-posta, yazarsanız telefon, talep ayrıntıları ve seçtiğiniz dosyaların adları (dosyaların kendisi yüklenmez)', 'Talebinizi değerlendirmek ve yanıtlamak; size alındı e-postası göndermek', 'Teklif talebinde m.5/2-c (sözleşmenin kurulması veya ifası); diğer sorularda m.5/2-f (meşru menfaat)'],
            ['Üyelik', 'Ad, e-posta, geri döndürülemez biçimde özetlenmiş (hash) şifre, eklerseniz adres', 'Hesabınızı oluşturmak, oturum açmanızı sağlamak', 'm.5/2-c (sözleşmenin kurulması veya ifası)'],
            ['Siteye her erişim', 'IP adresi, tarayıcı bilgisi, istek zamanı ve adresi, IP’den tahmin edilen ülke', 'Siteyi sunmak, dil seçmek, kötüye kullanımı ve saldırıları önlemek', 'm.5/2-f (sitenin güvenliği ve çalışması için meşru menfaat)'],
            ...(analytics
              ? [['Ziyaret istatistiği (yalnızca izin verirseniz)', 'Google Analytics çerez kimliği, görüntülenen sayfalar, yaklaşık konum, cihaz ve tarayıcı bilgisi', 'Hangi sayfaların kullanıldığını anlamak ve siteyi geliştirmek', 'm.5/1 (açık rıza)']]
              : []),
          ],
        },
        'Sizden özel nitelikli kişisel veri (sağlık, din, biyometrik veri gibi) istenmez; lütfen formlara bu tür bilgi yazmayın.',
      ],
    },
    {
      title: '3. Toplama yöntemi',
      blocks: [
        'Veriler elektronik ortamda; doldurduğunuz formlar ve hesap işlemleri yoluyla kısmen, sunucu kayıtları ve çerezler yoluyla tamamen otomatik yöntemlerle elde edilir.',
      ],
    },
    {
      title: '4. Verilerin aktarıldığı hizmetler ve yurt dışı',
      blocks: [
        'Site, aşağıdaki teknik hizmetler üzerinde çalışır. Bu hizmetlerin sunucuları yurt dışında olduğundan verileriniz yurt dışında işlenir:',
        {
          head: ['Hizmet', 'Amaç', 'Aktarılan veri'],
          rows: [
            ['Vercel (Almanya / ABD)', 'Sitenin barındırılması', 'Erişim kayıtları, form ve hesap isteklerinin iletilmesi'],
            ['Neon (ABD)', 'Veritabanı', 'Form mesajları ve hesap bilgileri'],
            ['Google – Gmail (ABD ve diğer ülkeler)', 'E-posta bildirimi ve yanıtı', 'Form mesajları, ad ve e-posta'],
            ['Cloudinary (ABD ve diğer ülkeler)', 'Site görsellerinin sunulması', 'Görsel tarayıcınızca doğrudan yüklendiğinde IP adresi ve tarayıcı bilgisi'],
            ['Google – YouTube (ABD ve diğer ülkeler)', 'Bir videoyu oynattığınızda videonun gösterilmesi', 'IP adresi, tarayıcı bilgisi, izleme bilgisi'],
            ...(analytics
              ? [['Google – Analytics (ABD ve diğer ülkeler)', 'İzin verirseniz ziyaret istatistiği', 'Yukarıdaki istatistik verileri']]
              : []),
          ],
        },
        ...(analytics
          ? ['İstatistik çerezlerine izin verdiğinizde verilerinizin yurt dışına aktarılmasına da onay vermiş olursunuz. Aktarımın yapıldığı ülkeler için Türkiye’nin yeterlilik kararı bulunmayabilir; bu durumda verilerinize ilgili ülkenin makamları kendi hukukuna göre erişebilir ve oradaki haklarınız Türkiye’dekinden farklı olabilir.']
          : []),
        'Bunların dışında verileriniz yalnızca kanunen zorunlu olduğunda yetkili kamu kurumlarına verilir.',
      ],
    },
    {
      title: '5. Oyun ve dış bağlantılar',
      blocks: [
        'Gear Clash’i tarayıcıda misafir olarak oynadığınızda ilerlemeniz cihazınızda saklanır. Oyunda Google hesabınızla giriş yapmayı seçerseniz Google’a bağlanılır ve ilerlemeniz oyunun sunucusundaki hesabınıza kaydedilir; ayrıntılar oyunun kendi gizlilik metnindedir: https://gear-clash.vercel.app/privacy/',
        'Cults3D, GitHub ve YouTube gibi dış sitelere giden bağlantılarda o sitelerin kendi gizlilik kuralları geçerlidir.',
      ],
    },
    {
      title: '6. Saklama süresi',
      blocks: [
        {
          list: [
            'Form mesajları: talebiniz sonuçlanana ve olası bir uyuşmazlık için gerekli olduğu sürece saklanır. Silinmesini istediğinizde, saklamayı gerektiren hukuki bir neden yoksa silinir.',
            'Hesap bilgileri: hesabınız açık olduğu sürece saklanır. Hesabınızı kapatmak için e-posta göndermeniz yeterlidir.',
            'Sunucu erişim kayıtları: barındırma hizmetinin uyguladığı süre boyunca tutulur.',
            'Çerezler: süreleri Çerez Politikası’nda tek tek yazılıdır.',
          ],
        },
      ],
    },
    {
      title: '7. Haklarınız (KVKK m.11)',
      blocks: [
        'Veri sorumlusuna başvurarak şunları isteyebilirsiniz:',
        {
          list: [
            'Kişisel verinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme,',
            'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,',
            'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,',
            'Eksik veya yanlış işlenmişse düzeltilmesini isteme,',
            'KVKK m.7’deki şartlar çerçevesinde silinmesini veya yok edilmesini isteme,',
            'Düzeltme ve silme işlemlerinin, verinin aktarıldığı üçüncü kişilere bildirilmesini isteme,',
            'Yalnızca otomatik sistemlerle yapılan analiz sonucu aleyhinize bir sonuç çıkmasına itiraz etme,',
            'Kanuna aykırı işleme nedeniyle zarara uğrarsanız zararın giderilmesini isteme.',
          ],
        },
        `Başvurunuzu, sitede kullandığınız e-posta adresinden ${LEGAL_EMAIL} adresine gönderebilirsiniz. Başvurular en geç 30 gün içinde ve kural olarak ücretsiz sonuçlandırılır. Yanıtı yetersiz bulursanız Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsiniz (https://www.kvkk.gov.tr).`,
        'Avrupa Birliği’nden erişiyorsanız ve GDPR uygulanıyorsa, verilerinizin taşınmasını veya işlenmesinin kısıtlanmasını da isteyebilir, işlemeye itiraz edebilir ve bulunduğunuz ülkenin veri koruma otoritesine başvurabilirsiniz.',
      ],
    },
  ],
})

const privacyEn = (analytics: boolean): LegalDoc => ({
  title: 'Privacy Notice',
  lede: 'Which personal data this site processes, why, and how.',
  metaDescription: 'Personal data processed on the FIXRAL site, purposes, legal bases, the services involved, and your rights under Turkish law (KVKK) and the GDPR.',
  sections: [
    {
      title: 'In short',
      blocks: [
        {
          list: [
            'FIXRAL is not a company; it is a personal project of Erdem Erciyas.',
            'Your data is not sold, used for advertising, or used to build a profile of you.',
            'You can browse the site without a name, email address or account. We only receive those if you fill in a form or open an account.',
            analytics
              ? 'Visit statistics are only collected if you allow them, and you can withdraw that permission at any time.'
              : 'The site does not use visit statistics or tracking tools.',
          ],
        },
      ],
    },
    {
      title: '1. Data controller',
      blocks: [
        `The data controller under the Turkish Personal Data Protection Law no. 6698 (KVKK) and, where it applies, the GDPR is ${LEGAL_CONTROLLER}, an individual. Contact: ${LEGAL_EMAIL}`,
      ],
    },
    {
      title: '2. Data, purposes and legal bases',
      blocks: [
        {
          head: ['When', 'Data', 'Purpose', 'Legal basis'],
          rows: [
            ['Quote and contact form', 'Name, email, phone if you enter it, request details and the names of files you select (the files themselves are not uploaded)', 'To assess and answer your request, and to send you a confirmation email', 'Quote requests: KVKK Art. 5/2-c, GDPR Art. 6(1)(b) (contract). Other questions: KVKK Art. 5/2-f, GDPR Art. 6(1)(f) (legitimate interest)'],
            ['Account', 'Name, email, password stored as an irreversible hash, address if you add one', 'To create your account and let you sign in', 'KVKK Art. 5/2-c, GDPR Art. 6(1)(b) (contract)'],
            ['Every visit', 'IP address, browser information, time and address of the request, country estimated from the IP address', 'To deliver the site, pick a language, and prevent abuse and attacks', 'KVKK Art. 5/2-f, GDPR Art. 6(1)(f) (legitimate interest in a secure, working site)'],
            ...(analytics
              ? [['Visit statistics (only if you allow them)', 'Google Analytics cookie ID, pages viewed, approximate location, device and browser information', 'To see which pages are used and improve the site', 'KVKK Art. 5/1, GDPR Art. 6(1)(a) (consent)']]
              : []),
          ],
        },
        'We do not ask for special categories of data (such as health, religion or biometric data); please do not enter them in the forms.',
      ],
    },
    {
      title: '3. How data is collected',
      blocks: [
        'Data is collected electronically: partly by automated means through the forms you fill in and your account actions, and fully by automated means through server logs and cookies.',
      ],
    },
    {
      title: '4. Services involved and transfers abroad',
      blocks: [
        'The site runs on the technical services below. Their servers are outside Türkiye, so your data is processed abroad:',
        {
          head: ['Service', 'Purpose', 'Data'],
          rows: [
            ['Vercel (Germany / USA)', 'Hosting the site', 'Access logs, transmission of form and account requests'],
            ['Neon (USA)', 'Database', 'Form messages and account details'],
            ['Google – Gmail (USA and other countries)', 'Email notification and reply', 'Form messages, name and email'],
            ['Cloudinary (USA and other countries)', 'Serving site images', 'IP address and browser information when your browser loads an image directly'],
            ['Google – YouTube (USA and other countries)', 'Showing a video when you play it', 'IP address, browser information, viewing information'],
            ...(analytics
              ? [['Google – Analytics (USA and other countries)', 'Visit statistics, if you allow them', 'The statistics data listed above']]
              : []),
          ],
        },
        ...(analytics
          ? ['By allowing statistics cookies you also agree to that data being transferred abroad. There may be no Turkish adequacy decision for the countries involved; authorities there may be able to access the data under their own law, and your rights there may differ from those in Türkiye.']
          : []),
        'Otherwise your data is only given to competent public authorities when the law requires it.',
      ],
    },
    {
      title: '5. The game and external links',
      blocks: [
        'When you play Gear Clash in the browser as a guest, your progress is stored on your device. If you choose to sign in to the game with Google, a connection to Google is made and your progress is saved to your account on the game’s server; see the game’s own privacy notice: https://gear-clash.vercel.app/privacy/',
        'External sites we link to, such as Cults3D, GitHub and YouTube, have their own privacy rules.',
      ],
    },
    {
      title: '6. How long data is kept',
      blocks: [
        {
          list: [
            'Form messages: kept until your request is resolved and for as long as needed for a possible dispute. If you ask for deletion, they are deleted unless there is a legal reason to keep them.',
            'Account details: kept while your account is open. To close your account, just send an email.',
            'Server access logs: kept for the period applied by the hosting service.',
            'Cookies: each duration is listed in the Cookie Policy.',
          ],
        },
      ],
    },
    {
      title: '7. Your rights',
      blocks: [
        'Under KVKK Art. 11 you can ask the data controller to:',
        {
          list: [
            'confirm whether your personal data is processed, and give you information about it,',
            'tell you the purpose of processing and whether the data is used accordingly,',
            'tell you which third parties, in Türkiye or abroad, it is transferred to,',
            'correct incomplete or inaccurate data,',
            'erase or destroy the data under the conditions of KVKK Art. 7,',
            'notify third parties who received the data of any correction or erasure,',
            'consider your objection to an unfavourable result produced solely by automated analysis,',
            'compensate you for damage caused by unlawful processing.',
          ],
        },
        `Send your request to ${LEGAL_EMAIL} from the email address you used on the site. Requests are answered within 30 days at the latest and, as a rule, free of charge. If you are not satisfied with the answer you can complain to the Turkish Personal Data Protection Board (https://www.kvkk.gov.tr).`,
        'If you are in the European Union and the GDPR applies, you can also ask for data portability or restriction of processing, object to processing, and complain to the data protection authority in your country.',
      ],
    },
  ],
})

const cookiesTr = (analytics: boolean): LegalDoc => ({
  title: 'Çerez Politikası',
  lede: 'Cihazınızda hangi kayıtlar, ne kadar süreyle ve neden tutuluyor.',
  metaDescription: 'FIXRAL sitesinin kullandığı çerezler ve tarayıcı kayıtları, süreleri, amaçları ve tercihlerinizi değiştirme yolları.',
  sections: [
    {
      title: 'Çerez nedir?',
      blocks: [
        'Çerez, bir sitenin tarayıcınıza kaydettiği küçük metin dosyasıdır. Bu site ayrıca aynı işi gören tarayıcı depolamasını (localStorage ve sessionStorage) kullanır. Aşağıdaki listeler ikisini de kapsar.',
      ],
    },
    {
      title: 'Siteyi çalıştıran ve seçiminizi hatırlayan kayıtlar',
      blocks: [
        'Bunlar istediğiniz işlevi sağlamak için gereklidir veya yaptığınız seçimi hatırlar. Reklam ya da izleme için kullanılmaz (KVKK m.5/2-c ve m.5/2-f).',
        {
          head: ['Ad', 'Tür', 'Amaç', 'Süre'],
          rows: [
            ['NEXT_LOCALE', 'Çerez', 'Dil seçicisinden seçtiğiniz dili hatırlar; dil seçmezseniz oluşmaz', '1 yıl'],
            ['fixral-public-theme', 'localStorage', 'Açık/koyu tema seçiminizi hatırlar; tema değiştirmezseniz oluşmaz', 'Siz silene kadar'],
            ['fixral-consent', 'localStorage', 'Çerez tercihinizi ve tarihini saklar', '6 ay sonra yeniden sorulur'],
            ['fx-loader-visited', 'sessionStorage', 'Açılış animasyonunun her sayfada tekrarlanmasını önler', 'Sekme kapanana kadar'],
            ['__Secure-next-auth.session-token', 'Çerez', 'Hesabınıza giriş yaptığınızda oturumunuzu açık tutar', '2 saat (kullandıkça yenilenir)'],
            ['__Host-next-auth.csrf-token, __Secure-next-auth.callback-url', 'Çerez', 'Giriş işlemini sahte isteklere karşı korur ve sizi doğru sayfaya döndürür', 'Tarayıcı kapanana kadar'],
            ['Gear Clash kayıtları', 'localStorage', 'Oyunu oynarsanız ilerlemenizi ve ayarlarınızı saklar', 'Siz silene kadar'],
          ],
        },
      ],
    },
    analytics
      ? {
          title: 'İstatistik çerezleri (yalnızca izninizle)',
          blocks: [
            'Google Analytics, siz “Kabul et” demeden yüklenmez. Hukuki sebep açık rızadır (KVKK m.5/1). Reklam özellikleri ve Google sinyalleri kapalıdır. Veriler yurt dışındaki Google sunucularında işlenir.',
            {
              head: ['Ad', 'Sağlayıcı', 'Amaç', 'Süre'],
              rows: [['_ga, _ga_*', 'Google (üçüncü taraf)', 'Ziyaretleri birbirinden ayırarak sayfa kullanım istatistiği üretir', '6 ay']],
            },
          ],
        }
      : {
          title: 'İstatistik ve reklam çerezleri',
          blocks: ['Sitede istatistik, reklam veya izleme çerezi kullanılmaz.'],
        },
    {
      title: 'YouTube videoları',
      blocks: [
        'Videolar siz oynatana kadar yüklenmez. Oynattığınızda YouTube’un gizliliği artırılmış modu (youtube-nocookie.com) açılır; bu sırada Google cihazınızda kendi kayıtlarını oluşturabilir. İstemiyorsanız videoyu oynatmamanız yeterlidir. Ayrıntılar: https://policies.google.com/privacy',
      ],
    },
    {
      title: 'Tercihinizi değiştirme',
      blocks: [
        ...(analytics
          ? ['Sayfanın altındaki “Çerez tercihleri” bağlantısından izninizi istediğiniz zaman verebilir veya geri alabilirsiniz. İzni geri aldığınızda Google Analytics çerezleri silinir.']
          : ['Çerez bildirimini sayfanın altındaki “Çerez tercihleri” bağlantısından yeniden açabilirsiniz.']),
        'Tüm kayıtları tarayıcınızın ayarlarındaki site verilerini temizleme seçeneğiyle de silebilirsiniz. Bu durumda dil ve tema seçiminiz sıfırlanır, oturumunuz kapanır ve oyundaki misafir ilerlemeniz silinir.',
      ],
    },
    {
      title: 'İletişim',
      blocks: [
        `Veri sorumlusu: ${LEGAL_CONTROLLER} (gerçek kişi) · ${LEGAL_EMAIL}. Haklarınız ve verilerin aktarıldığı hizmetler KVKK Aydınlatma Metni’nde açıklanır.`,
      ],
    },
  ],
})

const cookiesEn = (analytics: boolean): LegalDoc => ({
  title: 'Cookie Policy',
  lede: 'What is stored on your device, for how long, and why.',
  metaDescription: 'Cookies and browser storage used by the FIXRAL site, their duration and purpose, and how to change your preferences.',
  sections: [
    {
      title: 'What is a cookie?',
      blocks: [
        'A cookie is a small text file a site saves in your browser. This site also uses browser storage (localStorage and sessionStorage), which does the same job. The lists below cover both.',
      ],
    },
    {
      title: 'Records that run the site and remember your choices',
      blocks: [
        'These are needed for a function you asked for, or remember a choice you made. They are not used for advertising or tracking (KVKK Art. 5/2-c and 5/2-f; GDPR Art. 6(1)(b) and (f)).',
        {
          head: ['Name', 'Type', 'Purpose', 'Duration'],
          rows: [
            ['NEXT_LOCALE', 'Cookie', 'Remembers the language you pick in the language switch; not created unless you pick one', '1 year'],
            ['fixral-public-theme', 'localStorage', 'Remembers your light/dark theme choice; not created unless you change the theme', 'Until you delete it'],
            ['fixral-consent', 'localStorage', 'Stores your cookie choice and its date', 'Asked again after 6 months'],
            ['fx-loader-visited', 'sessionStorage', 'Stops the opening animation from repeating on every page', 'Until you close the tab'],
            ['__Secure-next-auth.session-token', 'Cookie', 'Keeps you signed in after you log in to your account', '2 hours (renewed while in use)'],
            ['__Host-next-auth.csrf-token, __Secure-next-auth.callback-url', 'Cookie', 'Protects sign-in against forged requests and returns you to the right page', 'Until you close the browser'],
            ['Gear Clash records', 'localStorage', 'Stores your progress and settings if you play the game', 'Until you delete them'],
          ],
        },
      ],
    },
    analytics
      ? {
          title: 'Statistics cookies (only with your permission)',
          blocks: [
            'Google Analytics is not loaded until you choose “Accept”. The legal basis is consent (KVKK Art. 5/1; GDPR Art. 6(1)(a)). Advertising features and Google signals are turned off. The data is processed on Google servers abroad.',
            {
              head: ['Name', 'Provider', 'Purpose', 'Duration'],
              rows: [['_ga, _ga_*', 'Google (third party)', 'Tells visits apart to produce page usage statistics', '6 months']],
            },
          ],
        }
      : {
          title: 'Statistics and advertising cookies',
          blocks: ['The site does not use statistics, advertising or tracking cookies.'],
        },
    {
      title: 'YouTube videos',
      blocks: [
        'Videos are not loaded until you play them. When you do, YouTube’s privacy-enhanced mode (youtube-nocookie.com) opens, and Google may create its own records on your device. If you do not want this, simply do not play the video. More: https://policies.google.com/privacy',
      ],
    },
    {
      title: 'Changing your choice',
      blocks: [
        ...(analytics
          ? ['Use the “Cookie preferences” link at the bottom of the page to give or withdraw your permission at any time. When you withdraw it, the Google Analytics cookies are deleted.']
          : ['You can reopen the cookie notice with the “Cookie preferences” link at the bottom of the page.']),
        'You can also delete all records by clearing site data in your browser settings. This resets your language and theme, signs you out, and deletes your guest progress in the game.',
      ],
    },
    {
      title: 'Contact',
      blocks: [
        `Data controller: ${LEGAL_CONTROLLER} (an individual) · ${LEGAL_EMAIL}. Your rights and the services involved are explained in the Privacy Notice.`,
      ],
    },
  ],
})

const DOCS: Record<LegalPageId, Record<Lang, (analytics: boolean) => LegalDoc>> = {
  privacy: { tr: privacyTr, en: privacyEn },
  cookies: { tr: cookiesTr, en: cookiesEn },
}

export const getLegalDoc = (page: LegalPageId, lang: Lang, analytics: boolean): LegalDoc => DOCS[page][lang](analytics)

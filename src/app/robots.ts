import { MetadataRoute } from 'next';
import { SITE_URL, SEO_LOCALES } from '../lib/seo-utils';

/** Hesap/oturum sayfaları her iki dilde de taranmaz */
const PRIVATE_SECTIONS = ['account', 'login', 'register', 'offline'];

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            // trailingSlash: false — yollar eğik çizgisiz yazılır (önek eşleşmesi alt yolları da kapsar)
            disallow: [
                '/admin',
                '/api/',
                ...SEO_LOCALES.flatMap((l) => PRIVATE_SECTIONS.map((s) => `/${l}/${s}`)),
            ],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}

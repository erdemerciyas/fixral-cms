import fs from 'fs';
import path from 'path';
import os from 'os';
import buildSitemap from '@/app/sitemap';

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Panel → Sitemap aracı: sitenin canlı sitemap'iyle (src/app/sitemap.ts) aynı
 * URL listesini, dil karşılıklarıyla (xhtml:link hreflang) XML dosyası olarak üretir.
 */
export class SitemapService {
    static async generateSitemapXML(): Promise<string> {
        const entries = await buildSitemap();
        const body = entries.map((u) => {
            const lastmod = u.lastModified ? new Date(u.lastModified).toISOString().split('T')[0] : '';
            const langs = Object.entries(u.alternates?.languages ?? {})
                .map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${esc(hl)}" href="${esc(String(href))}" />`)
                .join('\n');
            return [
                '  <url>',
                `    <loc>${esc(u.url)}</loc>`,
                lastmod && `    <lastmod>${lastmod}</lastmod>`,
                u.changeFrequency && `    <changefreq>${u.changeFrequency}</changefreq>`,
                u.priority !== undefined && `    <priority>${u.priority}</priority>`,
                langs,
                '  </url>',
            ].filter(Boolean).join('\n');
        }).join('\n');
        return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>`;
    }

    static async saveSitemapToFile(): Promise<string> {
        const xml = await this.generateSitemapXML();

        // Try writing to public/ first (works in local dev and VPS)
        // Fall back to /tmp/ for Vercel Serverless (read-only filesystem)
        let filePath: string;

        try {
            const publicDir = path.join(process.cwd(), 'public');
            if (!fs.existsSync(publicDir)) {
                fs.mkdirSync(publicDir, { recursive: true });
            }
            filePath = path.join(publicDir, 'sitemap.xml');
            fs.writeFileSync(filePath, xml);
        } catch (fsError) {
            // Serverless environment (Vercel) - write to /tmp
            console.warn('[SitemapService] Cannot write to public/, falling back to /tmp/');
            const tmpDir = os.tmpdir();
            filePath = path.join(tmpDir, 'sitemap.xml');
            fs.writeFileSync(filePath, xml);
        }

        return filePath;
    }
}

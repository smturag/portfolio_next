import { getSiteUrl } from '@/lib/siteConfig';

export default function robots() {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The admin area and its APIs have nothing to index.
        disallow: ['/admin', '/login', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

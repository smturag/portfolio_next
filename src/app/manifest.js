import { getPortfolioData } from '@/lib/portfolioStore';
import { buildDescription } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

/** Web app manifest, so the site installs with its own mark and colours. */
export default async function manifest() {
  const data = await getPortfolioData();
  const name = data?.personal?.name ?? 'S M Turag';
  const role = data?.personal?.titles?.[0] ?? 'Full Stack Developer';

  return {
    name: `${name} — ${role}`,
    short_name: data?.siteSettings?.brandName ?? name,
    description: buildDescription(data),
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0c',
    theme_color: '#4f62e0',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '16x16 32x32 48x48 64x64 128x128 256x256',
        type: 'image/x-icon',
      },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}

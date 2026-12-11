import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ThemeScript from '@/components/layout/ThemeScript';
import { getPortfolioData } from '@/lib/portfolioStore';
import { getSiteUrl } from '@/lib/siteConfig';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export async function generateMetadata() {
  const data = await getPortfolioData();
  const siteUrl = getSiteUrl();

  const name = data?.personal?.name ?? 'S M Turag';
  const role = data?.personal?.titles?.[0] ?? 'Full Stack Developer';
  const title = `${name} — ${role}`;
  const description =
    data?.personal?.heroSubtitle ??
    'Full stack web and mobile developer building scalable platforms, real-time systems and cross-platform apps.';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${name}`,
    },
    description,
    applicationName: `${name} Portfolio`,
    authors: [{ name, url: siteUrl }],
    creator: name,
    publisher: name,
    keywords: [
      name,
      ...(data?.personal?.titles ?? []),
      ...(data?.skills ?? []).map((skill) => skill.name),
      'Portfolio',
      'Software Engineer',
    ].filter(Boolean),
    alternates: { canonical: '/' },
    openGraph: {
      type: 'profile',
      siteName: `${name} — Portfolio`,
      title,
      description,
      url: siteUrl,
      locale: 'en_US',
      images: [{ url: '/assets/og-cover.jpg', width: 1200, height: 630, alt: `${name} — ${role}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/assets/og-cover.jpg'],
    },
    icons: {
      icon: '/favicon.ico',
      shortcut: '/favicon.ico',
      apple: '/assets/avatar.jpg',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0c' },
    { media: '(prefers-color-scheme: light)', color: '#fcfcfd' },
  ],
};

export default async function RootLayout({ children }) {
  const data = await getPortfolioData();
  const siteSettings = data?.siteSettings ?? {};
  const personal = data?.personal ?? {};

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-200 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to main content
        </a>

        <SiteHeader
          brandName={siteSettings.brandName ?? personal.name ?? 'Portfolio'}
          resumeUrl={personal.resumeUrl}
        />

        <main id="main">{children}</main>

        <SiteFooter siteSettings={siteSettings} personal={personal} />
      </body>
    </html>
  );
}

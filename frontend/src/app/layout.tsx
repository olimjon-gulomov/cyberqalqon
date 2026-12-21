import { THEME_BOOTSTRAP } from '@/lib/theme';
import type { Metadata, Viewport } from 'next';
import { Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import AppShell from '@/components/AppShell';
import SkipLink from '@/components/SkipLink';
import FaviconMotion from '@/components/FaviconMotion';

// Manrope instead of Inter: geometric, semi-condensed, unmistakably not the
// default UI font - and it ships a cyrillic subset, so the ru locale never
// falls back mid-sentence.
const sans = Manrope({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-mono',
});

const TITLE = 'CyberQalqon - kiber xavfsizlikni oʻrganish';

// GitHub Pages serves the app from a sub-path; mirrored here so URLs written by
// hand (the manifest) match the prefixed ones Next generates.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  // Must resolve to the domain that actually serves the app, otherwise the
  // relative OG/Twitter image URLs below resolve against a host that does not
  // exist and social previews render with no image. The GitHub Pages workflow
  // sets NEXT_PUBLIC_SITE_URL explicitly; this fallback matches it so a build
  // that forgets the variable still advertises the real deployment rather than
  // a stale third-party host.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cyber-qalqon.uz'),
  title: { default: TITLE, template: '%s · CyberQalqon' },
  description:
    'Kiber xavfsizlikni qisqa darslar, jonli laboratoriyalar va haftalik reyting bilan oʻrganing: oʻzbek, rus va ingliz tilida. Learn cybersecurity by doing.',
  applicationName: 'CyberQalqon',
  manifest: `${BASE_PATH}/manifest.json`,
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'CyberQalqon' },
  // `appleWebApp.capable` emits the deprecated apple-* tag; Chrome asks for the
  // standard mobile-web-app-capable alongside it. Declaring both silences the
  // console warning without dropping the iOS behaviour.
  other: { 'mobile-web-app-capable': 'yes' },
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: 'CyberQalqon',
    title: TITLE,
    description: 'Qisqa darslar, jonli laboratoriyalar va haftalik reyting. Учите кибербезопасность на практике. Learn cybersecurity by doing.',
    locale: 'uz_UZ',
    alternateLocale: ['ru_RU', 'en_US'],
    images: [{ url: `${BASE_PATH}/og.png`, width: 1200, height: 630, alt: 'CyberQalqon: kiber xavfsizlikni amalda oʻrganing' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: 'Qisqa darslar, jonli laboratoriyalar va haftalik reyting. Learn cybersecurity by doing.',
    images: [`${BASE_PATH}/og.png`],
  },
  // Both cards declared a large image card but shipped no image, so shares
  // rendered with no preview at all.
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#060908',
  width: 'device-width',
  initialScale: 1,
  // maximumScale is deliberately not set. Clamping it blocks pinch-zoom, which
  // is a WCAG 1.4.4 failure and the single most common accessibility complaint
  // on mobile.
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${sans.variable} ${mono.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Applies the saved/system theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        {/* Tab icon, declared here rather than as app/icon.* metadata: Next
            hydrates metadata links later, and FaviconMotion swaps these hrefs
            while it plays, which would make React re-insert duplicates. */}
        <link rel="icon" href={`${BASE_PATH}/icon.png?v=2`} type="image/png" sizes="512x512" data-cq-icon="" />
        <link rel="icon" href={`${BASE_PATH}/icon.svg?v=2`} type="image/svg+xml" sizes="any" data-cq-icon="" />
      </head>
      <body>
        <FaviconMotion />
        <AppProvider>
          <SkipLink />
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}

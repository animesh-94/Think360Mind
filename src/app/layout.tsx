import type { Metadata } from 'next';
import { SmoothScroll } from '@/components/SmoothScroll';
import './globals.css';

const SITE_URL = 'https://www.think360media.in';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Think360 Media — 360° Growth Partner | Building Brands From Every Angle',
  description:
    'Think360 Media brings branding, creativity, media, performance, and communication together under one shared vision to build consistent, memorable, and future-ready brands.',
  keywords: [
    'Think360 Media',
    '360 Growth Partner',
    'branding and creative agency Mumbai',
    'performance marketing',
    'social media marketing',
    'SEO',
    'media planning and buying',
    'AI marketing solutions',
    'Wadala Mumbai digital agency',
  ],
  alternates: {
    canonical: '/',
  },
  verification: {
    google: 'HIuhZvD9MqGRa3KQruPWvPomdCJ72WJkFvxOVQp_-MQ',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Think360 Media',
    title: 'Think360 Media — 360° Growth Partner | Building Brands From Every Angle',
    description:
      'Think360 Media brings branding, creativity, media, performance, and communication together under one shared vision to build consistent, memorable, and future-ready brands.',
    images: [
      {
        url: '/icon-512x512.png',
        width: 512,
        height: 512,
        alt: 'Think360 Media Logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Think360 Media — 360° Growth Partner',
    description:
      'Building Brands From Every Angle — Branding, Creative, Media, Performance & AI Solutions.',
    images: ['/icon-512x512.png'],
  },
};

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Think360 Media',
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512x512.png`,
    telephone: '+91-7045405070',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Office No. 408, Shram Jeevan Premises, Wadala',
      addressLocality: 'Mumbai',
      addressRegion: 'Maharashtra',
      postalCode: '400037',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://www.instagram.com/think360media_?bqrl=MXNzcWI3cm02YzVlYw==',
      'https://www.linkedin.com/company/think360media/',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Think360 Media',
    url: SITE_URL,
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager & GA4 DataLayer Initialization */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PRDSX5G5" />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WRDKWC4H" />
        {/* Organization & WebSite Structured Data for Google Search Logo & Site Name */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-dvh bg-black text-[var(--text-primary)] antialiased">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PRDSX5G5"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WRDKWC4H"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        <SmoothScroll />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-black focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

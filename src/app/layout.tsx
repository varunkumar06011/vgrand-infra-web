import type { Metadata } from "next";
import { Montserrat, Inter, Noto_Sans_Telugu } from 'next/font/google'
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RouteHandler from '@/components/RouteHandler';
import SmoothScroll from '@/components/SmoothScroll';
import "./globals.css";
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import { GoogleOAuthProvider } from '@react-oauth/google';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-heading',
  display: 'swap'
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap'
})

// Telugu tour text — not preloaded; the font file is fetched only if a
// user actually switches the tour UI to తెలుగు.
const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-telugu',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  // Relative URLs in every page's metadata resolve against this.
  metadataBase: new URL('https://vgrandgroup.com'),
  title: 'V Grand Infra | 3BHK Flats & Gated Community Apartments in Ongole',
  description: 'Gated community 2 & 3 BHK apartments in Koppolu, Ongole, Andhra Pradesh, next to NH-16. RERA registered Elite Homes with clubhouse, pool and gym. Book a site visit.',
  keywords: [
    '3bhk flats in ongole',
    'gated community in ongole',
    'flats in ongole for sale',
    'apartments in koppolu ongole',
    'rera approved projects in ongole',
    'real estate developers in ongole',
    'builders in ongole',
    'flats near nh-16 ongole',
    'elite homes ongole',
    'v grand infra',
  ].join(', '),
  openGraph: {
    title: 'V Grand Infra | Gated Community Apartments in Ongole',
    description: 'RERA registered gated community 3BHK apartments in Koppolu, Ongole, next to NH-16. Clubhouse, swimming pool, gym and 24x7 security.',
    url: '/',
    siteName: 'V Grand Infra',
    locale: 'en_IN',
    type: 'website',
    images: [{ url: '/icon.io/android-chrome-512x512.png', width: 512, height: 512, alt: 'V Grand Infra' }],
  },
  // No site-wide canonical here: metadata merges shallowly, so a root canonical
  // would make every page that doesn't set its own point Google at the homepage.
}

import { headers } from 'next/headers';
import VisitTracker from '@/components/VisitTracker';
import ConsentPopup from '@/components/ConsentPopup';
import FbClickTracker from '@/components/FbClickTracker';
import Script from 'next/script';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const fullPath = headersList.get('x-url') || '';
  const isAdmin = fullPath.includes('/admin');

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const fbPixelId = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
  const content = (
    <>
      <VisitTracker />
      {!isAdmin && <FbClickTracker />}
      {!isAdmin && <ConsentPopup />}
      <RouteHandler />
      {!isAdmin && <Navbar />}
      <SmoothScroll>
        <main>{children}</main>
      </SmoothScroll>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppButton variant="floating" phoneNumber="919030143333" />}
    </>
  );

  const siteUrl = 'https://vgrandgroup.com';
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'V Grand Infra',
    alternateName: 'VGrand Infra',
    url: siteUrl,
    logo: `${siteUrl}/icon.io/android-chrome-512x512.png`,
    sameAs: [
      'https://www.facebook.com/vgrandinfra',
      'https://www.instagram.com/vgrandinfra',
      'https://www.linkedin.com/company/v-grand-infra'
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-90301-43333',
      contactType: 'Sales',
      areaServed: 'IN',
      availableLanguage: ['English', 'Telugu']
    }
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'V Grand Infra',
    image: `${siteUrl}/icon.io/android-chrome-512x512.png`,
    url: siteUrl,
    telephone: '+91-90301-43333',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Koppolu, Ongole',
      addressLocality: 'Ongole',
      addressRegion: 'Andhra Pradesh',
      postalCode: '523001',
      addressCountry: 'IN'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 15.5135,
      longitude: 80.0537
    },
    areaServed: ['Ongole', 'Koppolu', 'Prakasam District', 'Andhra Pradesh'],
    sameAs: [
      'https://www.facebook.com/vgrandinfra',
      'https://www.instagram.com/vgrandinfra',
      'https://www.linkedin.com/company/v-grand-infra'
    ],
    openingHours: 'Mo-Su 09:00-19:00'
  };

  return (
    <html lang="en" className={`${montserrat.variable} ${inter.variable} ${notoTelugu.variable}`} suppressHydrationWarning>
      <body className={`${inter.className} ${montserrat.className}`} suppressHydrationWarning>
        {!isAdmin && (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema).replace(/</g, '\\u003c') }}
            />
          </>
        )}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        {fbPixelId && (
          <Script id="fb-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${fbPixelId}');fbq('track','PageView');`}
          </Script>
        )}
        {fbPixelId && (
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              alt=""
              src={`https://www.facebook.com/tr?id=${fbPixelId}&ev=PageView&noscript=1`}
            />
          </noscript>
        )}
        {googleClientId ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            {content}
          </GoogleOAuthProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}

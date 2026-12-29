import type { Metadata } from "next";
import { Anek_Latin, Anek_Telugu } from 'next/font/google'
import LiftMenu from '@/components/LiftMenu';
import Footer from '@/components/Footer';
import RouteHandler from '@/components/RouteHandler';
import SmoothScroll from '@/components/SmoothScroll';
import "./globals.css";
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import { GoogleOAuthProvider } from '@react-oauth/google';
import PublicOnly, { PageFrame } from '@/components/PublicOnly';

// Anek is one family drawn for Indian scripts, so English and Telugu match. The width axis lets
// headlines open out while body text stays regular.
const anek = Anek_Latin({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-anek',
  display: 'swap',
})

// Telugu — not preloaded; the browser fetches it only on pages that show Telugu text.
const anekTelugu = Anek_Telugu({
  subsets: ['telugu'],
  variable: '--font-telugu',
  display: 'swap',
  preload: false,
})

export const metadata = {
  metadataBase: new URL('https://vgrandgroup.com'),
  title: 'V Grand Infra | Apartments & Flats in Ongole, Andhra Pradesh',
  description: 'Premium 2 & 3 BHK gated community flats in Ongole & Koppolu, AP. RERA registered, adjacent to NH-16. Homes from ₹29 Lakhs by V Grand Infra.',
  keywords: [
    'best construction company in ongole',
    'best builders in ongole',
    'top real estate developers in ongole',
    'infrastructure company in prakasam district',
    'trusted builders in ongole',
    'vgrand infra ongole projects',
    'premium flats in ongole',
    'flats in ongole for sale',
    'apartments in ongole under 30 lakhs',
    'gated community in ongole',
    'ongole real estate projects',
    'new housing projects in ongole 2026',
    'flats near ongole',
    'flats in koppolu ongole',
    'flats near nh-16 ongole',
    'elite homes ongole',
    'ఒంగోలు లో ఫ్లాట్స్',
    'real estate in prakasam district andhra pradesh',
    'best gated community flats under 30 lakhs in ongole',
    'affordable apartments in ongole for middle class',
    'ready to move flats in ongole with amenities',
    '2bhk flats in ongole near highway',
    'budget housing projects in ongole',
    'low cost flats in ongole with emi options',
    'high quality construction in ongole',
    'trusted infrastructure company in ongole',
    'rera approved projects in ongole',
    'modern gated community with security in ongole',
    'eco friendly housing projects in ongole',
    'premium lifestyle apartments ongole',
    'best areas to buy flats in ongole',
    'ongole property price trends 2026',
    'is it safe to invest in ongole real estate',
    'how to choose a builder in ongole',
    'real estate investment in prakasam district',
    'luxury flats in ongole',
    'upcoming projects in ongole',
    'residential projects in ongole',
    'best apartments in ongole',
    'affordable housing in ongole',
    'top builders in prakasam district',
    'ongole flats price',
    'flats for sale near ongole highway',
    '1bhk flats in ongole',
    '2bhk flats in ongole',
    '3bhk flats in ongole',
    'gated community apartments in ongole',
    'ready to move apartments in ongole',
    'ongoing projects in ongole',
    'newly launched flats in ongole',
    'real estate developers in andhra pradesh',
    'best housing projects in ongole',
    'ongole property investment opportunities',
    'cheap flats in ongole',
    'real estate companies in ongole',
    'top construction companies in ongole',
    'best real estate company in ongole',
    'ongole real estate market',
    'affordable gated communities in ongole',
    'investment properties in ongole',
    'ongole residential flats for sale',
    'best infrastructure projects in ongole',
    'ongole builders and developers'
  ].join(', '),
  openGraph: {
    title: 'V Grand Infra | Best Apartments in Ongole from ₹29 Lakhs',
    description: 'Premium 3BHK gated community flats in Ongole & Koppolu. RERA registered P08440065656. Adjacent to NH-16 highway. Starting ₹29 Lakhs.',
    url: 'https://vgrandgroup.com',
    siteName: 'V Grand Infra',
    locale: 'en_IN',
    type: 'website',
  },
}

import VisitTracker from '@/components/VisitTracker';
import ClickTracker from '@/components/ClickTracker';
import BackToTop from '@/components/BackToTop';
import PageTracker from '@/components/PageTracker';
import ConsentPopup from '@/components/ConsentPopup';
import FbClickTracker from '@/components/FbClickTracker';
import Script from 'next/script';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const fbPixelId = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
  const content = (
    <>
      <a href="#content" className="fixed left-4 top-4 z-[3000] -translate-y-24 bg-white px-4 py-3 font-semibold text-night focus:translate-y-0">Skip to content</a>
      <VisitTracker />
      <RouteHandler />
      <PublicOnly>
        <FbClickTracker />
        <ClickTracker />
        <PageTracker />
        <ConsentPopup />
        <LiftMenu />
        <BackToTop />
      </PublicOnly>
      <SmoothScroll>
        <PageFrame>
          <div id="content">{children}</div>
        </PageFrame>
      </SmoothScroll>
      <PublicOnly>
        <Footer />
        <WhatsAppButton variant="floating" phoneNumber="919030143333" />
      </PublicOnly>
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
    email: 'vgrandinfra@gmail.com',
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
    priceRange: '₹29 Lakhs - ₹80 Lakhs',
    areaServed: 'Ongole, Koppolu, Prakasam District, Andhra Pradesh'
  };

  return (
    <html lang="en" className={`${anek.variable} ${anekTelugu.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <PublicOnly>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema).replace(/</g, '\\u003c') }}
            />
        </PublicOnly>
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

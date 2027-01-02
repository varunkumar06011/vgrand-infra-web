import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 90, 95, 100],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'vgrand-infra-web.vercel.app' },
      { protocol: 'https', hostname: 'sqpnywqcmshkcrogurlw.supabase.co' },
      // the current Supabase project (kept next to the old one so nothing already stored stops loading)
      { protocol: 'https', hostname: 'yyrpbybllgnypveqtfrt.supabase.co' }
    ],
  },
  async redirects() {
    return [
      // The site is V Grand Infra only; the hospital lives with the other projects.
      { source: '/group', destination: '/', permanent: false },
      { source: '/restaurant/:town*', destination: '/', permanent: false },
      { source: '/hospital/:town*', destination: '/projects/v-grand-healthcare', permanent: true },
      // the calculator was removed along with all prices
      { source: '/emi-calculator', destination: '/', permanent: false },
      // the live address of the Tripura page
      { source: '/projects/tripura', destination: '/projects/v-grand-tripura', permanent: true },
    ];
  },
  async headers() {
    // 3D models and pictures keep their file names when replaced, so cache them for a week and
    // refresh quietly in the background (repeat visits are fast; updates still arrive)
    const longCache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
    return [
      { source: '/models/:path*', headers: longCache },
      { source: '/images/:path*', headers: longCache },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://accounts.google.com https://www.googletagmanager.com https://www.google-analytics.com https://ssl.gstatic.com https://connect.facebook.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http:",
              "media-src 'self' https:",
              "connect-src 'self' blob: https://sqpnywqcmshkcrogurlw.supabase.co https://yyrpbybllgnypveqtfrt.supabase.co https://graph.facebook.com https://graph.instagram.com https://www.facebook.com https://www.google-analytics.com https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com",
              "frame-src 'self' https://accounts.google.com https://www.google.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;

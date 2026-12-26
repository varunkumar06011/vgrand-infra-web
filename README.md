This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Construction Updates (photos from Penguin OS)

Public pages: `/construction-updates` (projects) and `/construction-updates/<slug>` (daily gallery with date filters and full-screen viewer). Navbar submenu: **Construction Updates**.

Setup:
1. Run `supabase_construction_gallery.sql` in the Supabase SQL Editor (two new tables, RLS on, no public policy).
2. Set the server-side env var `CONSTRUCTION_SYNC_TOKEN` (24+ random characters). Penguin OS uses the same value as `SITE_GALLERY_TOKEN`. Never expose it with a `NEXT_PUBLIC_` prefix.
3. Penguin OS calls `POST /api/construction-sync` (multipart, bearer token) to publish and `DELETE /api/construction-sync?external_id=...` to hide. A project's gallery is created automatically on its first photo. Photos are stored in the existing `projects` bucket under `construction-gallery/`.

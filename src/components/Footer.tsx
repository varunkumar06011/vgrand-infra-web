import Link from 'next/link';
import { floors, navProjects } from '@/data/nav';
import Logo from './Logo';
import FooterSkyline from './FooterSkyline';
import {
  SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_EMAIL, SITE_ADDRESS_LINES, SITE_MAPS_URL, SITE_INSTAGRAM, SITE_FACEBOOK, SITE_HOURS, SITE_WHATSAPP_NUMBER,
} from '@/lib/site';

const a = 'transition-colors hover:text-timber-300';

export default function Footer() {
  return (
    <footer className="on-night bg-night-900 pb-dock pl-rail text-white">
      {/* the three projects, lit for the evening */}
      <div className="bg-[linear-gradient(180deg,#121430_0%,#262a52_100%)] pt-16 md:pt-24">
        <div className="container-x flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="max-w-[14ch]">Come and see it on site</h2>
            <p className="mt-4 max-w-[46ch] text-[18px] text-white/85">Walk the floors, check the materials and meet the team in Koppolu.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
            <a href={`https://wa.me/${SITE_WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline">WhatsApp us</a>
          </div>
        </div>
        <div className="container-x mt-10 !px-0 md:!px-10 lg:!px-14"><FooterSkyline /></div>
      </div>

      <div className="container-x pb-10 pt-12 md:pt-16">
        <a href={`tel:${SITE_PHONE_TEL}`} className={`inline-block text-[clamp(34px,6.6vw,100px)] font-semibold leading-none tracking-tight tabular-nums [font-stretch:116%] ${a}`}>
          {SITE_PHONE_DISPLAY}
        </a>
        <p className="mt-3 text-[18px]">{SITE_HOURS}</p>

        <div className="mt-14 grid gap-12 border-t border-white/30 pt-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.1fr]">
          <div className="max-w-[340px]">
            <Logo size={104} className="-ml-4 -mt-5" />
            <p>Quality construction, honest pricing and transparent timelines. Building homes for families across Ongole and Prakasam district.</p>
            <p className="mt-4">RERA registered developer. <Link href="/approvals" className="underline underline-offset-4 hover:text-timber-300">View registrations</Link></p>
          </div>
          <div>
            <h3 className="!text-[19px]">Floors</h3>
            <ul className="mt-4 grid gap-1">
              {floors.map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className={`flex gap-4 py-2 ${a}`}><span aria-hidden className="w-4 tabular-nums">{f.floor}</span>{f.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="!text-[19px]">Projects</h3>
            <ul className="mt-4 grid gap-1">
              {navProjects.map((p) => <li key={p.slug}><Link href={`/projects/${p.slug}`} className={`block py-2 ${a}`}>{p.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3 className="!text-[19px]">Visit and contact</h3>
            <address className="mt-4 grid gap-3 not-italic">
              <a href={SITE_MAPS_URL} target="_blank" rel="noopener noreferrer" className={a}>
                {SITE_ADDRESS_LINES.map((l) => <span key={l} className="block">{l}</span>)}
              </a>
              <a href={`mailto:${SITE_EMAIL}`} className={`break-all ${a}`}>{SITE_EMAIL}</a>
              <span className="flex gap-6">
                <a href={SITE_INSTAGRAM} target="_blank" rel="noopener noreferrer" className={`py-2 underline underline-offset-4 ${a}`}>Instagram</a>
                <a href={SITE_FACEBOOK} target="_blank" rel="noopener noreferrer" className={`py-2 underline underline-offset-4 ${a}`}>Facebook</a>
              </span>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/30 pt-6 text-[15px] md:flex-row md:justify-between lg:pr-16">
          <p>© {new Date().getFullYear()} V Grand Infra. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms-and-conditions" className={a}>Terms and conditions</Link>
            <Link href="/privacy-policy" className={a}>Privacy policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

'use client';

import { Fragment, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import EnquireModal from './EnquireModal';

const InstagramIcon = ({ size = 24 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);

const FacebookIcon = ({ size = 24 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Projects', href: '/projects' },
  { name: 'About', href: '/about' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Contact', href: '/contact' },
];

type GalleryLink = { slug: string; name: string };

/** Loads the projects that have a Construction Updates gallery, once, the first time the menu is opened. */
const useGalleryProjects = () => {
  const [projects, setProjects] = useState<GalleryLink[]>([]);
  const [loaded, setLoaded] = useState(false);
  const load = () => {
    if (loaded) return;
    setLoaded(true);
    fetch('/api/construction-gallery?projects=1')
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => setProjects(Array.isArray(d.projects) ? d.projects : []))
      .catch(() => setProjects([]));
  };
  return { projects, load };
};

const ConstructionMenu = ({ projects, load }: { projects: GalleryLink[]; load: () => void }) => {
  const [open, setOpen] = useState(false);
  const show = () => { load(); setOpen(true); };
  return (
    <div
      className="relative"
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
        className="flex items-center gap-1 text-[#1a1a1a] hover:text-[#C0392B] transition-colors text-sm font-medium uppercase tracking-wider"
      >
        Construction Updates <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute left-0 top-full pt-3 z-[1001]">
          <div className="min-w-[240px] whitespace-nowrap bg-white border border-[#f0e0e0] rounded-md shadow-xl py-2">
            <Link href="/construction-updates" onClick={() => setOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#C0392B] hover:bg-[#fff5f5]">
              All projects
            </Link>
            {projects.map((p) => (
              <Link key={p.slug} href={`/construction-updates/${p.slug}`} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-[#1a1a1a] hover:bg-[#fff5f5] hover:text-[#C0392B]">
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEnquireModalOpen, setIsEnquireModalOpen] = useState(false);
  const [mobileGalleryOpen, setMobileGalleryOpen] = useState(false);
  const gallery = useGalleryProjects();

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-[1000] bg-white border-b border-[#f0e0e0] h-[84px] flex items-center justify-between px-8 w-full shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
    >
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center no-underline">
          <div className="relative w-[58px] h-[58px] md:w-[72px] md:h-[72px]">
            <Image
              src="/icon.io/apple-touch-icon.png"
              alt="V Grand Infra Logo"
              fill
              priority
              unoptimized={true}
              className="rounded-[10px] object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
            />
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6 desktop-nav">
          {navLinks.map((link) => (
            <Fragment key={link.name}>
              <Link
                href={link.href}
                className="text-[#1a1a1a] hover:text-[#C0392B] transition-colors text-sm font-medium uppercase tracking-wider"
              >
                {link.name}
              </Link>
              {link.name === 'Projects' && <ConstructionMenu projects={gallery.projects} load={gallery.load} />}
            </Fragment>
          ))}

          {/* Social Icons */}
          <div className="flex items-center gap-4 px-3 border-l border-slate-200">
            <a 
              href="https://www.instagram.com/vgrandinfra?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-[#C0392B] transition-colors"
              aria-label="Instagram"
            >
              <InstagramIcon size={18} />
            </a>
            <a 
              href="https://www.facebook.com/VGrandInfra/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-[#C0392B] transition-colors"
              aria-label="Facebook"
            >
              <FacebookIcon size={18} />
            </a>
          </div>


          {/* Enquire Now */}
          <button
            onClick={() => setIsEnquireModalOpen(true)}
            className="text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded text-white transition-colors bg-[#C0392B] hover:bg-[#a93226]"
          >
            Enquire Now
          </button>
        </div>

        {/* Mobile Header Items */}
        <div className="lg:hidden flex items-center gap-3">
          <div className="flex items-center gap-3 mr-1">
            <a href="https://www.instagram.com/vgrandinfra?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
               target="_blank" 
               rel="noopener noreferrer"
               className="text-[#1a1a1a] hover:text-[#C0392B] transition-colors"
               aria-label="Instagram">
              <InstagramIcon size={19} />
            </a>
            <a href="https://www.facebook.com/VGrandInfra/" 
               target="_blank" 
               rel="noopener noreferrer"
               className="text-[#1a1a1a] hover:text-[#C0392B] transition-colors"
               aria-label="Facebook">
              <FacebookIcon size={19} />
            </a>
          </div>

          <button
            onClick={() => setIsEnquireModalOpen(true)}
            className="text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded text-white transition-colors bg-[#C0392B] hover:bg-[#a93226]"
          >
            Enquire Now
          </button>
          
          <button
            className="text-[#1a1a1a] hover:text-[#C0392B] transition-colors mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden absolute top-full left-0 right-0 overflow-hidden bg-white border-t border-[#f0e0e0] shadow-xl"
          >
            <div className="flex flex-col px-6 py-6 gap-5">
              {navLinks.map((link) => (
                <Fragment key={link.name}>
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-[#1a1a1a] hover:text-[#C0392B] text-base font-medium uppercase tracking-wider transition-colors"
                  >
                    {link.name}
                  </Link>
                  {link.name === 'Projects' && (
                    <div>
                      <button
                        type="button"
                        aria-expanded={mobileGalleryOpen}
                        onClick={() => { gallery.load(); setMobileGalleryOpen((v) => !v); }}
                        className="flex items-center gap-2 text-[#1a1a1a] hover:text-[#C0392B] text-base font-medium uppercase tracking-wider transition-colors"
                      >
                        Construction Updates <ChevronDown size={16} className={mobileGalleryOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                      </button>
                      {mobileGalleryOpen && (
                        <div className="flex flex-col gap-3 mt-3 ml-3 pl-4 border-l-2 border-[#f0e0e0]">
                          <Link href="/construction-updates" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-semibold text-[#C0392B]">All projects</Link>
                          {gallery.projects.map((p) => (
                            <Link key={p.slug} href={`/construction-updates/${p.slug}`} onClick={() => setIsMobileMenuOpen(false)} className="text-sm text-[#1a1a1a] hover:text-[#C0392B]">
                              {p.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </Fragment>
              ))}


              {/* Mobile Social Links */}
              <div className="flex justify-center gap-8 pt-6 mt-2 border-t border-slate-100">
                <a 
                  href="https://www.instagram.com/vgrandinfra?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-[#C0392B] transition-colors"
                  aria-label="Instagram"
                >
                  <InstagramIcon size={24} />
                </a>
                <a 
                  href="https://www.facebook.com/VGrandInfra/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-[#C0392B] transition-colors"
                  aria-label="Facebook"
                >
                  <FacebookIcon size={24} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <EnquireModal 
        isOpen={isEnquireModalOpen} 
        onClose={() => setIsEnquireModalOpen(false)} 
      />
    </nav>
  );
};

export default Navbar;

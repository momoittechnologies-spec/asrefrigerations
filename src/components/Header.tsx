import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Menu,
  X,
  MapPin,
  ChevronDown,
  Check,
  QrCode,
  ClipboardList,
  ArrowUpRight,
  Search
} from 'lucide-react';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';
import { getServicesForCity, ServiceItem } from '../data/servicesData';
import { ActiveGeoLocation } from '../services/geoLocation';

interface HeaderProps {
  lang: Language;
  selectedCity: CityId;
  onSelectCity: (city: CityId) => void;
  onOpenBooking: () => void;
  onOpenQr: () => void;
  onOpenPortals: () => void;
  onOpenCityModal?: () => void;
  activeLocation?: ActiveGeoLocation | null;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCity,
  onSelectCity,
  onOpenBooking,
  onOpenQr,
  onOpenPortals,
  onOpenCityModal,
  activeLocation,
  searchQuery = '',
  onSearchChange
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeNavHref, setActiveNavHref] = useState('#services');
  const [hoveredNavHref, setHoveredNavHref] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const navItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const cityConfig = CITIES_DATA[selectedCity];
  const cityServices = getServicesForCity(selectedCity);

  const navLinks = [
    { href: '#services', label: 'Services' },
    { href: '#why-us', label: 'Promise' },
    { href: '#reviews', label: 'Reviews' },
    { href: '#mobile-app', label: 'Apps' },
    { href: '#faq', label: 'FAQ' }
  ];

  // Smooth scroll progress hairline & scroll-spy for desktop liquid nav
  useEffect(() => {
    let rafId = 0;
    const sectionIds = navLinks.map((l) => l.href.slice(1));

    const updateScrollState = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));

      const probeY = scrollTop + 180;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          current = id;
        }
      }
      setActiveNavHref(`#${current}`);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Measure and glide the liquid pill indicator smoothly on desktop
  useEffect(() => {
    const targetHref = hoveredNavHref || activeNavHref;
    const syncPill = () => {
      const el = navItemRefs.current[targetHref];
      const container = navRef.current;
      if (el && container) {
        setPillStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
          opacity: 1
        });
      }
    };
    syncPill();
    window.addEventListener('resize', syncPill, { passive: true });
    return () => window.removeEventListener('resize', syncPill);
  }, [activeNavHref, hoveredNavHref]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCityDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches: ServiceItem[] = searchQuery.trim()
    ? cityServices
        .filter((s) => {
          const q = searchQuery.trim().toLowerCase();
          return (
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.category.replace('_', ' ').toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  const scrollToServices = () => {
    setSearchFocused(false);
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDesktopNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setActiveNavHref(href);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/82 backdrop-blur-2xl border-b border-white/85 shadow-[0_8px_30px_-14px_rgba(37,99,235,0.18)] text-[#0F172A] transition-colors">
      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-6 2xl:px-10">
        <div className="flex items-center justify-between h-16 sm:h-[74px] gap-2.5 xl:gap-3 2xl:gap-5">
          {/* Left: Brand Logo + City Pill */}
          <div className="flex items-center gap-2 sm:gap-3 2xl:gap-4 min-w-0 sm:shrink-0">
            <a href="#" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 sm:shrink-0 focus:outline-none">
              <img
                src="/as-logo-square.png"
                alt="AS Refrigerations"
                className="w-8 h-8 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-xl object-cover border border-[#E5E7EB] shadow-2xs shrink-0 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col text-left leading-none min-w-0 sm:shrink-0">
                <span className="text-[14px] sm:text-[16px] xl:text-[17px] font-extrabold tracking-[-0.025em] text-[#0F172A] whitespace-nowrap truncate sm:overflow-visible">
                  AS <span className="text-[#C81E1E]">Refrigerations</span>
                </span>
                <span className="hidden sm:block text-[10px] font-semibold text-[#64748B] mt-0.5 whitespace-nowrap">
                  Trusted Doorstep Care · Est. 2014
                </span>
              </div>
            </a>

            {/* City Selector Pill */}
            <div className="relative shrink-0" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => {
                  if (onOpenCityModal) {
                    onOpenCityModal();
                  } else {
                    setCityDropdownOpen((v) => !v);
                  }
                }}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 2xl:px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-50/90 to-indigo-50/90 border border-sky-200/80 hover:border-sky-400/70 shadow-2xs text-[11px] sm:text-xs font-semibold text-[#0F172A] transition cursor-pointer craft-pill-press max-w-[116px] sm:max-w-[210px] xl:max-w-[180px] 2xl:max-w-[270px]"
                title={
                  activeLocation?.locality
                    ? `Active location: ${activeLocation.locality}, ${cityConfig.name}`
                    : 'Switch service city (Kadapa / Bangalore)'
                }
              >
                <span className="relative flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-[#C81E1E]" />
                  {activeLocation && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute -top-0.5 -right-0.5 ring-1 ring-white"
                      title="Location Active"
                    />
                  )}
                </span>
                <span className="truncate">
                  {activeLocation?.locality && activeLocation.city === selectedCity
                    ? `${cityConfig.name} · ${activeLocation.locality.replace(/\s*\([^)]*\)\s*/g, '')}`
                    : cityConfig.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              </button>

              {cityDropdownOpen && !onOpenCityModal && (
                <div className="absolute left-0 mt-2 w-60 bg-white rounded-xl border border-[#E5E7EB] shadow-lg p-1.5 z-50 animate-fadeIn">
                  {(['kadapa', 'bangalore'] as CityId[]).map((cid) => {
                    const cfg = CITIES_DATA[cid];
                    const active = cid === selectedCity;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => {
                          onSelectCity(cid);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs transition cursor-pointer ${
                          active ? 'bg-[#F5F5F7] font-bold text-[#0F172A]' : 'text-[#525866] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-[#0F172A]">{cfg.name}</div>
                          <div className="text-[11px] text-[#64748B]">{cfg.state}</div>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#C81E1E]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Center: Inline Service Search (Urban Company style) */}
          {onSearchChange && (
            <div className="hidden lg:block relative flex-1 min-w-[170px] max-w-[220px] xl:max-w-[220px] 2xl:max-w-[330px] mx-1" ref={searchRef}>
              <div className="relative">
                <Search className="w-4 h-4 text-[#2563EB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchFocused(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      scrollToServices();
                    }
                  }}
                  placeholder={`Search ${cityConfig.name} services...`}
                  aria-label="Global service search"
                  className="w-full pl-9 pr-8 py-2 bg-white/85 hover:bg-white focus:bg-white border border-sky-200/80 focus:border-sky-400 shadow-2xs rounded-xl text-xs font-medium text-[#0F172A] placeholder-[#64748B] focus:outline-none transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear header search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-2xl shadow-xl p-2 z-50 animate-fadeIn text-left">
                  {searchMatches.length === 0 ? (
                    <div className="p-3 text-xs text-[#64748B]">
                      No exact rate match. Press Enter to view all services.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {searchMatches.map((svc) => (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={scrollToServices}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[#F5F5F7] transition text-left cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0F172A] truncate">{svc.name}</div>
                            <div className="text-[11px] text-[#64748B]">{svc.duration}</div>
                          </div>
                          <span className="text-xs font-extrabold font-mono-num text-[#0F172A] shrink-0">
                            {svc.price > 0 ? `₹${svc.price}` : 'Quote'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Right: Liquid-Smooth Desktop Nav + Phone + Track Order + Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 xl:gap-3 shrink-0">
            <nav
              ref={navRef}
              onMouseLeave={() => setHoveredNavHref(null)}
              className="hidden xl:flex items-center gap-0.5 liquid-nav-shell rounded-full p-1 mr-1"
              aria-label="Primary navigation"
            >
              <span
                aria-hidden="true"
                className="liquid-nav-indicator"
                style={{
                  transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.opacity
                }}
              />
              {navLinks.map((item) => {
                const isActive = (hoveredNavHref || activeNavHref) === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    ref={(node) => {
                      navItemRefs.current[item.href] = node;
                    }}
                    onMouseEnter={() => setHoveredNavHref(item.href)}
                    onFocus={() => setHoveredNavHref(item.href)}
                    onBlur={() => setHoveredNavHref(null)}
                    onClick={(e) => handleDesktopNavClick(e, item.href)}
                    className={`relative z-10 px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[12px] 2xl:text-[13px] font-semibold transition-colors duration-200 whitespace-nowrap ${
                      isActive ? 'text-[#1D4ED8]' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/75 border border-slate-200/70 text-xs font-bold text-[#0F172A] hover:bg-sky-50/80 hover:border-sky-300/70 transition font-mono-num whitespace-nowrap"
              title={`Call ${cityConfig.name} dispatch desk`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
              <span>{cityConfig.phone}</span>
            </a>

            <button
              type="button"
              onClick={onOpenPortals}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl border border-sky-200/80 bg-white/85 backdrop-blur-md hover:border-sky-400 hover:bg-sky-50/70 text-xs font-semibold text-[#0F172A] transition cursor-pointer craft-pill-press whitespace-nowrap"
              title="Track active booking or open technician portal"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex px-3.5 2xl:px-4 py-2 rounded-xl gloss-btn-primary text-white text-xs 2xl:text-[13px] font-bold cursor-pointer whitespace-nowrap"
            >
              Book Service
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden p-2 rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A] hover:bg-[#F5F5F7] transition cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop-only liquid scroll progress hairline */}
      <div className="hidden lg:block w-full overflow-hidden h-[2px] bg-sky-100/60" aria-hidden="true">
        <div
          className="desktop-scroll-rail w-full"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-[#E5E7EB] px-4 py-4 space-y-3 animate-fadeIn">
          {onSearchChange && (
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setMobileMenuOpen(false);
                    scrollToServices();
                  }
                }}
                placeholder="Search AC wash, gas refill, fridge..."
                className="w-full pl-9 pr-3 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#0F172A] placeholder-[#64748B] focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] text-xs font-semibold text-[#0F172A] transition"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] font-mono-num"
            >
              <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
              <span>{cityConfig.phone}</span>
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortals();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] border border-[#E5E7EB] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Track / Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQr();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#525866] cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Kit</span>
              </button>
              <a
                href="https://www.reviewsmart.online/r/as-refrigeration"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#525866]"
              >
                <span>4.9★ Reviews</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

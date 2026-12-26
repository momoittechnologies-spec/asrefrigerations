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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const cityConfig = CITIES_DATA[selectedCity];
  const cityServices = getServicesForCity(selectedCity);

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

  const navLinks = [
    { href: '#services', label: 'Services' },
    { href: '#why-us', label: 'Promise' },
    { href: '#reviews', label: 'Reviews' },
    { href: '#mobile-app', label: 'Apps' },
    { href: '#faq', label: 'FAQ' }
  ];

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

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-2xl border-b border-white/80 shadow-[0_6px_28px_-12px_rgba(37,99,235,0.16)] text-[#0F172A] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[74px] gap-3">
          {/* Left: Brand Logo + City Pill */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <a href="#" className="flex items-center gap-2.5 group min-w-0 focus:outline-none">
              <img
                src="/as-logo-square.png"
                alt="AS Refrigerations"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
              />
              <div className="flex flex-col text-left leading-none min-w-0">
                <span className="text-[14px] sm:text-[16px] font-extrabold tracking-[-0.025em] text-[#0F172A] whitespace-nowrap truncate">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-50/90 to-indigo-50/90 border border-sky-200/80 hover:border-sky-400/70 shadow-2xs text-xs font-semibold text-[#0F172A] transition cursor-pointer craft-pill-press max-w-[175px] sm:max-w-[220px]"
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
            <div className="hidden lg:block relative flex-1 min-w-[175px] max-w-[260px] mx-2" ref={searchRef}>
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

          {/* Right: Nav + Track Order + Helpline + Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <nav className="hidden xl:flex items-center gap-3.5 mr-1" aria-label="Primary navigation">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[13px] font-semibold text-[#475569] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-sky-50/70 transition font-mono-num whitespace-nowrap"
              title={`Call ${cityConfig.name} dispatch desk`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
              <span>{cityConfig.phone}</span>
            </a>

            <button
              type="button"
              onClick={onOpenPortals}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200/80 bg-white/85 backdrop-blur-md hover:border-sky-400 hover:bg-sky-50/70 text-xs font-semibold text-[#0F172A] transition cursor-pointer craft-pill-press"
              title="Track active booking or open technician portal"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex px-4 py-2 rounded-xl gloss-btn-primary text-white text-xs sm:text-[13px] font-bold cursor-pointer whitespace-nowrap"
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

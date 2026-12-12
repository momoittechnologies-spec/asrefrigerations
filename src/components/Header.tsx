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
  ArrowUpRight
} from 'lucide-react';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface HeaderProps {
  lang: Language;
  selectedCity: CityId;
  onSelectCity: (city: CityId) => void;
  onOpenBooking: () => void;
  onOpenQr: () => void;
  onOpenPortals: () => void;
  onOpenCityModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCity,
  onSelectCity,
  onOpenBooking,
  onOpenQr,
  onOpenPortals,
  onOpenCityModal
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const cityConfig = CITIES_DATA[selectedCity];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { href: '#services', label: 'Services & Rates' },
    { href: '#why-us', label: 'Workshop' },
    { href: '#reviews', label: 'Reviews' },
    { href: '#mobile-app', label: 'Mobile Apps' },
    { href: '#faq', label: 'FAQ' }
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#E6E3DC] text-[#111318] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-2 sm:gap-3">
          {/* Left: Brand Mark + City Switcher */}
          <div className="flex items-center gap-2 sm:gap-5 min-w-0">
            <a href="#" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 focus:outline-none">
              <img
                src="/as-logo-square.png"
                alt="AS Refrigerations"
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl object-cover border border-[#E6E3DC] shadow-2xs shrink-0"
              />
              <div className="flex flex-col text-left leading-none min-w-0">
                <span className="text-[14px] sm:text-[17px] font-extrabold tracking-[-0.02em] text-[#111318] whitespace-nowrap truncate">
                  AS <span className="text-[#C81E1E]">Refrigerations</span>
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-[#525866] mt-1 whitespace-nowrap">
                  Est. 2014 · Doorstep AC &amp; Appliance Care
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
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white border border-[#E6E3DC] hover:border-[#111318]/40 text-xs font-semibold text-[#111318] transition cursor-pointer craft-pill-press"
                title="Switch service city (Kadapa / Bangalore)"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" />
                <span>{cityConfig.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              </button>

              {cityDropdownOpen && !onOpenCityModal && (
                <div className="absolute left-0 mt-2 w-60 bg-white rounded-xl border border-[#E6E3DC] shadow-lg p-1.5 z-50 animate-fadeIn">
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
                          active ? 'bg-[#F3F1EB] font-bold text-[#111318]' : 'text-[#525866] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-[#111318]">{cfg.name}</div>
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

          {/* Center: Clean Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-semibold text-[#525866] hover:text-[#111318] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Direct Helpline, Track Order & Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-semibold text-[#111318] hover:bg-[#F3F1EB] transition font-mono-num whitespace-nowrap"
              title={`Call ${cityConfig.name} dispatch desk`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
              <span>{cityConfig.phone}</span>
            </a>

            <button
              type="button"
              onClick={onOpenPortals}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6E3DC] bg-white hover:border-[#111318]/40 text-xs font-semibold text-[#111318] transition cursor-pointer craft-pill-press"
              title="Track active booking or open technician portal"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#525866]" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#C81E1E] hover:bg-[#A91717] text-white text-xs sm:text-[13px] font-semibold shadow-xs transition cursor-pointer craft-pill-press whitespace-nowrap"
            >
              Book a Visit
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-[#E6E3DC] bg-white text-[#111318] hover:bg-[#F3F1EB] transition cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6E3DC] px-4 py-4 space-y-3 animate-fadeIn">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E3DC] text-xs font-semibold text-[#111318] hover:border-[#111318]/30 transition"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pt-2 border-t border-[#F0EDE6] flex flex-wrap items-center justify-between gap-2">
            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111318] font-mono-num"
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
                className="px-3 py-1.5 rounded-lg bg-[#F3F1EB] text-xs font-semibold text-[#111318] cursor-pointer"
              >
                Track / Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQr();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6E3DC] text-xs font-semibold text-[#525866] cursor-pointer"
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

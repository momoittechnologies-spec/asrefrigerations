import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  ExternalLink,
  QrCode,
  X
} from 'lucide-react';
import {
  KADAPA_CITY_AREAS,
  KADAPA_DISTRICT_TOWNS,
  BANGALORE_KAMMANAHALLI_AREAS,
  getServicesForCity
} from '../data/servicesData';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface FooterProps {
  lang: Language;
  selectedCity?: CityId;
  onSelectCity?: (city: CityId) => void;
  onOpenBooking: () => void;
  onOpenQr?: () => void;
  onOpenPortals?: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC<FooterProps> = ({
  selectedCity = 'kadapa',
  onSelectCity,
  onOpenBooking,
  onOpenQr,
  onOpenPortals
}) => {
  const [activePolicyModal, setActivePolicyModal] = useState<string | null>(null);
  const [coverageOverride, setCoverageOverride] = useState<CityId | null>(null);
  const coverageTab = coverageOverride ?? selectedCity;

  const cityConfig = CITIES_DATA[selectedCity];
  const cityServices = getServicesForCity(selectedCity).slice(0, 6);

  const policies: Record<string, { title: string; content: string }> = {
    refund: {
      title: '30-Day Service Guarantee & Cancellation Policy',
      content:
        '1. Free Cancellation: Service bookings may be cancelled at zero charge before technician dispatch.\n' +
        '2. 30-Day Workmanship Warranty: If the serviced defect recurs within 30 days, our lead technician re-inspects and repairs it at zero additional labor fee.\n' +
        '3. Genuine Spares: New OEM replacement parts carry standard manufacturer warranty.'
    },
    partner: {
      title: 'AS Partner Network Ethics & Terms',
      content:
        '1. Punctuality & Rate Integrity: Partner technicians adhere to 60-minute city dispatch targets and official AS Refrigerations transparent pricing.\n' +
        '2. Genuine Refrigerants & Spares: Pure factory-sealed refrigerants and calibrated testing protocols are mandatory.'
    }
  };

  return (
    <footer className="bg-gradient-to-b from-[#EEF5FF] via-[#F5F7FF] to-[#ECFDF5] border-t border-sky-100/80 text-[#475569] text-left pt-14 pb-28 md:pb-14 text-xs">
      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-12">
        {/* Main 4-Column Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand Summary & Dispatch Callout */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/as-logo-square.png"
                alt="AS Refrigerations"
                className="w-9 h-9 rounded-xl object-cover border border-[#E6E3DC]"
              />
              <div>
                <div className="text-base font-extrabold text-[#111318]">
                  AS <span className="text-[#C81E1E]">Refrigerations</span>
                </div>
                <div className="text-[11px] text-[#525866]">
                  Doorstep HVAC &amp; Appliance Care · Est. 2014
                </div>
              </div>
            </div>

            <p className="text-xs text-[#525866] leading-relaxed">
              Trusted doorstep repair across Kadapa District and North-East Bangalore. Upfront rate
              card, pure factory-sealed refrigerants, and 30-day warranty.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenBooking}
                className="gloss-btn-primary px-4 py-2 rounded-xl text-white font-bold text-xs cursor-pointer"
              >
                Book Doorstep Visit
              </button>
              <a
                href={`tel:+${cityConfig.phoneRaw}`}
                className="px-4 py-2 rounded-xl bg-[#FAF9F6] border border-[#E6E3DC] hover:border-[#111318] text-[#111318] font-semibold font-mono-num text-xs transition"
              >
                {cityConfig.phone}
              </a>
            </div>
          </div>

          {/* Col 2: Navigation & Portals */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#111318]">
              Directory
            </h4>
            <ul className="space-y-2 font-medium">
              <li>
                <a href="#services" className="hover:text-[#111318] transition">
                  Service Rates
                </a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-[#111318] transition">
                  Workshop &amp; Standards
                </a>
              </li>
              <li>
                <a href="#amc" className="hover:text-[#111318] transition">
                  Annual AMC Plans
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#111318] transition">
                  Google Reviews (4.9★)
                </a>
              </li>
              <li>
                <a href="#mobile-app" className="hover:text-[#111318] transition">
                  Android Apps &amp; APK
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#111318] transition">
                  Support &amp; FAQ
                </a>
              </li>
              {onOpenPortals && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenPortals}
                    className="text-[#111318] font-semibold hover:text-[#C81E1E] transition cursor-pointer text-left"
                  >
                    Track Order / Staff Portal
                  </button>
                </li>
              )}
              {onOpenQr && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenQr}
                    className="inline-flex items-center gap-1.5 text-[#525866] hover:text-[#111318] transition cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>AC QR Sticker</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: City-Dynamic Popular Rates */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#111318]">
              {cityConfig.name} Standard Rates
            </h4>
            <ul className="space-y-2">
              {cityServices.map((svc) => (
                <li key={svc.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-[#525866]">{svc.name}</span>
                  <span className="font-mono-num font-bold text-[#111318] shrink-0">
                    {svc.price > 0 ? `₹${svc.price.toLocaleString('en-IN')}` : 'Quote'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-1 text-[11px] text-[#15803D] font-medium">
              ₹{cityConfig.diagnosticFee} visit charge adjusted into repair bill.
            </div>
          </div>

          {/* Col 4: Workshop Address & Helpline */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#111318]">
              {cityConfig.name} Hub &amp; Helpline
            </h4>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                <span className="leading-snug">
                  <strong className="text-[#111318] block">{cityConfig.workshopName}</strong>
                  {cityConfig.workshopAddress}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#111318] shrink-0" />
                <a
                  href={`tel:+${cityConfig.phoneRaw}`}
                  className="font-mono-num font-bold text-[#111318] hover:text-[#C81E1E] transition"
                >
                  {cityConfig.phone}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#64748B] shrink-0" />
                <a href={`mailto:${cityConfig.email}`} className="hover:text-[#111318] transition">
                  {cityConfig.email}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#64748B] shrink-0" />
                <span>Open Daily · Rapid Doorstep Dispatch</span>
              </div>
            </div>
          </div>
        </div>

        {/* Service Coverage Explorer */}
        <div className="pt-8 border-t border-[#E6E3DC] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#111318]">Verified Service Coverage</div>
              <p className="text-[11px] text-[#525866]">
                Full district coverage across Kadapa HQ &amp; local rapid hub in Kammanahalli,
                Bangalore.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB] self-start">
              {(['kadapa', 'bangalore'] as CityId[]).map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => {
                    setCoverageOverride(cid);
                    if (onSelectCity) onSelectCity(cid);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    coverageTab === cid
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#525866] hover:text-[#0F172A]'
                  }`}
                >
                  {cid === 'kadapa' ? 'Kadapa District' : 'Bangalore (Kammanahalli)'}
                </button>
              ))}
            </div>
          </div>

          {coverageTab === 'kadapa' ? (
            <div className="flex flex-wrap gap-1.5">
              {[...KADAPA_CITY_AREAS, ...KADAPA_DISTRICT_TOWNS].map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#E5E7EB] text-[11px] text-[#334155]"
                >
                  {area}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {BANGALORE_KAMMANAHALLI_AREAS.map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#E5E7EB] text-[11px] text-[#334155]"
                >
                  {area}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Legal & Attribution Bar */}
        <div className="pt-6 border-t border-[#E6E3DC] flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#64748B]">
          <div>© {CURRENT_YEAR} AS Refrigerations. All rights reserved.</div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-[#111318]">
              Terms &amp; Conditions
            </a>
            <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="hover:text-[#111318]">
              Privacy Policy
            </a>
            <button
              type="button"
              onClick={() => setActivePolicyModal('refund')}
              className="hover:text-[#111318] cursor-pointer"
            >
              30-Day Warranty
            </button>
            <button
              type="button"
              onClick={() => setActivePolicyModal('partner')}
              className="hover:text-[#111318] cursor-pointer"
            >
              Partner Ethics
            </button>
            <a
              href="/partner-agreement.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111318] font-semibold"
            >
              Partner Agreement
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            <span>Technology Partner:</span>
            <a
              href="https://www.momoittechnologies.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#111318] hover:text-[#C81E1E] transition"
            >
              <span>MOMO IT TECHNOLOGIES</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {activePolicyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-[#111318] rounded-2xl max-w-lg w-full p-6 text-left shadow-2xl border border-[#E6E3DC] relative animate-fadeIn">
            <button
              type="button"
              onClick={() => setActivePolicyModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3F1EB] flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-[#15803D]" />
              <h3 className="text-base font-extrabold">{policies[activePolicyModal]?.title}</h3>
            </div>

            <div className="text-xs text-[#525866] whitespace-pre-line leading-relaxed bg-[#FAF9F6] p-4 rounded-xl border border-[#E6E3DC]">
              {policies[activePolicyModal]?.content}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setActivePolicyModal(null)}
                className="py-2 px-5 rounded-xl bg-[#111318] text-white font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

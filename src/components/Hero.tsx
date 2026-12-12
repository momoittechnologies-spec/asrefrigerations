import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  ArrowRight,
  Star,
  Clock,
  ShieldCheck,
  Navigation,
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { Language } from '../data/translations';
import { ServiceItem, detectCityFromLocation } from '../data/servicesData';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface HeroProps {
  lang: Language;
  selectedCity?: CityId;
  onSelectCity?: (city: CityId) => void;
  onExpressBook: (data: {
    appliance: string;
    issue: string;
    city?: CityId;
    area: string;
    phone: string;
    name: string;
  }) => void;
  onOpenBooking: () => void;
  onSelectCategory: (cat: ServiceItem['category']) => void;
}

export const Hero: React.FC<HeroProps> = ({
  selectedCity = 'kadapa',
  onSelectCity,
  onExpressBook,
  onOpenBooking
}) => {
  const cityConfig = CITIES_DATA[selectedCity];

  const [appliance, setAppliance] = useState('AC');
  const [customIssue, setCustomIssue] = useState<string | null>(null);
  const [customArea, setCustomArea] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const issueOptions: Record<string, string[]> = {
    AC:
      selectedCity === 'bangalore'
        ? [
            'Antibacterial Foam Wash / Master Wash',
            'AC Not Cooling / Warm Air',
            'Gas Leakage & Refill (R32 / R410 / R22)',
            'Water Leakage from Indoor Unit',
            'AC Uninstallation & New Fitting',
            'Strange Noise / PCB Error / Power Issue'
          ]
        : [
            'Deep Jet Wash / Foam Cleaning',
            'AC Not Cooling / Warm Air',
            'Gas Leakage & Refill (R32 / R410 / R22)',
            'Water Leakage from Indoor Unit',
            'AC Uninstallation & New Fitting',
            'Strange Noise / PCB Error / Power Issue'
          ],
    Refrigerator: [
      'Fridge Not Cooling / Upper Freezing Only',
      'Gas Refill / Leak Repair (R134a / R600a)',
      'Water Leaking Inside / Defrost Issue',
      'Strange Compressor Sound / Tripping Power',
      'Double Door / Inverter Inoperative'
    ],
    'Washing Machine': [
      'Drum Not Rotating / Spin Issue',
      'Water Not Draining / OE Error',
      'Power On Problem / PCB Board Fault',
      'Excessive Vibration & Noise',
      'Deep Descale Wash Needed'
    ],
    Electrical: [
      'Geyser Heating Coil / Thermostat Repair',
      'Microwave Oven Not Heating',
      'Inverter & Home Wiring Tripping',
      'Ceiling Fan & Switchboard Fixing'
    ]
  };

  const activeIssues = issueOptions[appliance] || [];
  const issue =
    customIssue && activeIssues.includes(customIssue) ? customIssue : activeIssues[0] || '';
  const area = customArea || cityConfig.localities[0];

  const handleApplianceSwitch = (nextAppliance: string) => {
    setAppliance(nextAppliance);
    const firstIssue = issueOptions[nextAppliance]?.[0] || null;
    setCustomIssue(firstIssue);
  };

  const handleHeroGpsDetect = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Location detection is unavailable in this browser.');
      return;
    }
    setGpsDetecting(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const detected = detectCityFromLocation(undefined, lat, lng);
        if (onSelectCity && detected !== selectedCity) {
          onSelectCity(detected);
        }

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const rawLoc =
              addr.suburb || addr.neighbourhood || addr.city_district || addr.locality || '';
            if (rawLoc) {
              const matched = CITIES_DATA[detected].localities.find(
                (loc) =>
                  loc.toLowerCase().includes(rawLoc.toLowerCase()) ||
                  rawLoc.toLowerCase().includes(loc.toLowerCase())
              );
              setCustomArea(matched || rawLoc);
            }
          }
        } catch {
          // Keep default locality on reverse geocode failure
        }

        setGpsDetecting(false);
        setGpsStatus(
          `Detected ${detected === 'bangalore' ? 'Bangalore (Kammanahalli)' : 'Kadapa District'} rates.`
        );
      },
      () => {
        setGpsDetecting(false);
        setGpsStatus('Enable location permission or pick your area below.');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setFormError('Enter a valid 10-digit mobile number for technician dispatch.');
      return;
    }
    setFormError(null);
    const detected = detectCityFromLocation(area);
    if (detected !== selectedCity && onSelectCity) {
      onSelectCity(detected);
    }
    onExpressBook({
      appliance,
      issue,
      city: detected || selectedCity,
      area: area.trim() || cityConfig.localities[0],
      phone: phone.trim(),
      name: name.trim() || 'Customer'
    });
  };

  return (
    <section className="bg-[#FAF9F6] border-b border-[#E6E3DC] pt-8 pb-12 sm:pt-14 sm:pb-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left: Editorial Headline, Proof & Visual Anchor */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E6E3DC] text-xs font-semibold text-[#525866]">
              <span className="w-2 h-2 rounded-full bg-[#15803D]" />
              <span>
                {selectedCity === 'kadapa'
                  ? 'Kadapa District HQ · 60-Min Doorstep Arrival'
                  : 'Kammanahalli Branch Hub · North-East Bangalore'}
              </span>
            </div>

            {/* Display Heading */}
            <h1 className="text-[2.15rem] sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#111318]">
              {selectedCity === 'kadapa' ? (
                <>
                  Precision AC &amp; Appliance Repair across{' '}
                  <span className="text-[#C81E1E]">Kadapa District.</span>
                </>
              ) : (
                <>
                  Fast Doorstep AC &amp; Appliance Service in{' '}
                  <span className="text-[#C81E1E]">Bangalore.</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-[17px] text-[#525866] max-w-xl leading-relaxed font-normal">
              Led by Master Technician <strong className="font-semibold text-[#111318]">Shaik Sameer</strong>{' '}
              since 2014. High-pressure 120-bar jet wash, genuine factory-sealed refrigerants,
              upfront rates, and a 30-day service warranty.
            </p>

            {/* Primary CTA Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#111318] hover:bg-[#242833] text-white text-sm font-semibold transition craft-pill-press"
              >
                <span>View Transparent Rates</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={`tel:+${cityConfig.phoneRaw}`}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#E6E3DC] hover:border-[#111318]/40 text-sm font-semibold text-[#111318] transition font-mono-num"
              >
                <Phone className="w-4 h-4 text-[#C81E1E]" />
                <span>{cityConfig.phone}</span>
              </a>

              <button
                type="button"
                onClick={onOpenBooking}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#C81E1E] hover:underline cursor-pointer"
              >
                <span>Full Booking Form</span>
              </button>
            </div>

            {/* Clean Architectural Proof Strip */}
            <div className="grid grid-cols-3 gap-4 border-y border-[#E6E3DC] py-4 max-w-xl">
              <div>
                <div className="flex items-center gap-1 text-lg sm:text-xl font-extrabold text-[#111318] font-mono-num">
                  <span>4.9</span>
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <div className="text-xs text-[#525866] font-medium mt-0.5">
                  928+ Google Reviews
                </div>
              </div>

              <div className="border-l border-[#E6E3DC] pl-4">
                <div className="flex items-center gap-1.5 text-lg sm:text-xl font-extrabold text-[#111318] font-mono-num">
                  <Clock className="w-4 h-4 text-[#C81E1E] shrink-0 hidden sm:block" />
                  <span>60 Min</span>
                </div>
                <div className="text-xs text-[#525866] font-medium mt-0.5">
                  Express Arrival
                </div>
              </div>

              <div className="border-l border-[#E6E3DC] pl-4">
                <div className="flex items-center gap-1.5 text-lg sm:text-xl font-extrabold text-[#111318] font-mono-num">
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 hidden sm:block" />
                  <span>30 Days</span>
                </div>
                <div className="text-xs text-[#525866] font-medium mt-0.5">
                  Written Warranty
                </div>
              </div>
            </div>

            {/* Real Workshop & Lead Photo Anchor */}
            <div className="flex items-center gap-3.5 pt-1">
              <div className="flex -space-x-2 shrink-0">
                <img
                  src="/sameer.jpg"
                  alt="Founder & Master Technician Shaik Sameer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#FAF9F6] shadow-2xs"
                />
                <img
                  src="/shop-front.jpg"
                  alt="AS Refrigerations Workshop"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#FAF9F6] shadow-2xs"
                />
              </div>
              <div className="text-xs text-[#525866] leading-snug">
                <span className="font-bold text-[#111318] block">
                  50,000+ Home &amp; Commercial Visits Completed
                </span>
                <span>
                  {selectedCity === 'kadapa'
                    ? 'Mariapuram Workshop · 36+ Kadapa Mandals Covered'
                    : 'Kammanahalli Hub · Kalyan Nagar, Banaswadi & HBR'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Crisp Express Booking Workbench */}
          <div className="lg:col-span-5">
            <div className="craft-surface rounded-2xl p-5 sm:p-7 text-left">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F0EDE6]">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#111318] tracking-tight">
                    Book a Doorstep Visit
                  </h2>
                  <p className="text-xs text-[#525866] mt-0.5">
                    Inspection fee <span className="font-mono-num font-bold text-[#111318]">₹{cityConfig.diagnosticFee}</span> waived upon repair approval.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#F3F1EB] text-[11px] font-bold text-[#111318] font-mono-num shrink-0">
                  {cityConfig.name}
                </span>
              </div>

              <form onSubmit={handleQuickSubmit} className="space-y-4 pt-4">
                {/* Appliance Segmented Pills */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1.5">
                    1. Appliance
                  </label>
                  <div className="grid grid-cols-4 gap-1 bg-[#F3F1EB] p-1 rounded-xl border border-[#E6E3DC]">
                    {['AC', 'Refrigerator', 'Washing Machine', 'Electrical'].map((item) => {
                      const active = appliance === item;
                      const shortLabel =
                        item === 'Washing Machine' ? 'Washer' : item === 'Refrigerator' ? 'Fridge' : item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleApplianceSwitch(item)}
                          className={`py-2 px-1.5 rounded-lg text-xs font-semibold transition cursor-pointer truncate ${
                            active
                              ? 'bg-white text-[#111318] shadow-2xs border border-[#E6E3DC]'
                              : 'text-[#525866] hover:text-[#111318]'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Issue Select */}
                <div>
                  <label
                    htmlFor="hero-issue"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1.5"
                  >
                    2. Service or Issue
                  </label>
                  <select
                    id="hero-issue"
                    value={issue}
                    onChange={(e) => setCustomIssue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E3DC] focus:border-[#111318] focus:outline-none text-sm font-medium text-[#111318]"
                  >
                    {(issueOptions[appliance] || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Locality + GPS Detect */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="hero-area"
                      className="text-[11px] font-bold uppercase tracking-wider text-[#525866]"
                    >
                      3. Locality in {cityConfig.name}
                    </label>
                    <button
                      type="button"
                      onClick={handleHeroGpsDetect}
                      disabled={gpsDetecting}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C81E1E] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{gpsDetecting ? 'Detecting...' : 'Auto-detect GPS'}</span>
                    </button>
                  </div>

                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="hero-area"
                      value={cityConfig.localities.includes(area) ? area : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') setCustomArea(e.target.value);
                      }}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E6E3DC] focus:border-[#111318] focus:outline-none text-sm font-medium text-[#111318]"
                    >
                      {!cityConfig.localities.includes(area) && (
                        <option value="__custom__">{area}</option>
                      )}
                      {cityConfig.localities.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  {gpsStatus && (
                    <p className="text-[11px] font-medium text-[#15803D] mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>{gpsStatus}</span>
                    </p>
                  )}
                </div>

                {/* Phone & Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="hero-phone"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1.5"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="hero-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit WhatsApp no."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E3DC] focus:border-[#111318] focus:outline-none text-sm font-medium text-[#111318] font-mono-num placeholder:font-sans placeholder:text-[#94A3B8]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-name"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="hero-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E3DC] focus:border-[#111318] focus:outline-none text-sm font-medium text-[#111318] placeholder:text-[#94A3B8]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#C81E1E]">{formError}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#A91717] text-white text-sm font-bold shadow-sm transition cursor-pointer flex items-center justify-center gap-2 craft-pill-press"
                >
                  <span>Confirm 60-Min Slot</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-between pt-1 text-xs text-[#525866]">
                  <span>Pay only after satisfaction via UPI / Cash</span>
                  <a
                    href={`https://wa.me/${cityConfig.whatsappNumber}?text=${encodeURIComponent(
                      `Hi AS Refrigerations (${cityConfig.name}), I need service for my ${appliance}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import {
  MapPin,
  ArrowRight,
  Star,
  Clock,
  ShieldCheck,
  Navigation,
  MessageSquare,
  CheckCircle2,
  Wind,
  Thermometer,
  Refrigerator,
  Waves,
  Zap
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
  onOpenBooking,
  onSelectCategory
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

  const categoryTiles: {
    id: ServiceItem['category'];
    title: string;
    sub: string;
    icon: React.ReactNode;
    accentBg: string;
    badge?: string;
  }[] = [
    {
      id: 'ac',
      title: selectedCity === 'bangalore' ? 'AC Foam & Jet Clean' : 'AC Jet & Foam Wash',
      sub: selectedCity === 'bangalore' ? 'From ₹550' : 'From ₹550',
      icon: <Wind className="w-5 h-5 text-sky-600" />,
      accentBg: 'bg-sky-50',
      badge: 'Popular'
    },
    {
      id: 'ac',
      title: 'AC Gas & Repair',
      sub: 'R32 / R410A / R22',
      icon: <Thermometer className="w-5 h-5 text-[#C81E1E]" />,
      accentBg: 'bg-red-50'
    },
    {
      id: 'fridge',
      title: 'Refrigerator Care',
      sub: `Visit ₹${cityConfig.diagnosticFee}`,
      icon: <Refrigerator className="w-5 h-5 text-emerald-600" />,
      accentBg: 'bg-emerald-50'
    },
    {
      id: 'washing_machine',
      title: 'Washing Machine',
      sub: 'Front & Top Load',
      icon: <Waves className="w-5 h-5 text-indigo-600" />,
      accentBg: 'bg-indigo-50'
    },
    {
      id: 'electrical',
      title: 'Geyser & Electrical',
      sub: 'From ₹300',
      icon: <Zap className="w-5 h-5 text-amber-600" />,
      accentBg: 'bg-amber-50'
    },
    {
      id: 'amc',
      title: 'Annual AMC Plan',
      sub: 'Home & Clinic SLA',
      icon: <ShieldCheck className="w-5 h-5 text-[#0F172A]" />,
      accentBg: 'bg-slate-200/70'
    }
  ];

  return (
    <section className="bg-white border-b border-[#E5E7EB] pt-7 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT: Signature Urban Company Category Picker + Proof Strip */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E7EB] text-xs font-semibold text-[#525866]">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>
                  {selectedCity === 'kadapa'
                    ? 'Kadapa District HQ · 60-Min Doorstep Arrival'
                    : 'Bangalore (Kammanahalli) · 60-Min Doorstep Arrival'}
                </span>
              </div>

              <h1 className="text-[2rem] sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-[#0F172A]">
                {selectedCity === 'kadapa'
                  ? 'Home appliance care, at your doorstep in Kadapa'
                  : 'Home appliance care, at your doorstep in Bangalore'}
              </h1>

              <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-lg">
                Verified technicians led by{' '}
                <strong className="font-semibold text-[#0F172A]">Shaik Sameer</strong> since 2014.
                Transparent rate cards, factory-sealed refrigerants, and a 30-day warranty.
              </p>
            </div>

            {/* Urban Company Framed "What are you looking for?" Visual Grid */}
            <div className="craft-surface rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  What are you looking for?
                </h2>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="text-xs font-semibold text-[#C81E1E] hover:underline cursor-pointer"
                >
                  Quick Form →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {categoryTiles.map((tile) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => onSelectCategory(tile.id)}
                    className="uc-tile rounded-xl p-3 sm:p-3.5 text-left flex flex-col justify-between gap-2.5 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-1.5 w-full">
                      <div
                        className={`w-10 h-10 rounded-xl ${tile.accentBg} flex items-center justify-center shrink-0`}
                      >
                        {tile.icon}
                      </div>
                      {tile.badge && (
                        <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                          {tile.badge}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs sm:text-[13px] font-bold text-[#0F172A] leading-snug group-hover:text-[#C81E1E] transition-colors">
                        {tile.title}
                      </div>
                      <div className="text-[11px] font-medium text-[#64748B] mt-0.5 font-mono-num">
                        {tile.sub}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Urban Marketplace Trust Numbers */}
            <div className="grid grid-cols-3 gap-4 pt-1 max-w-lg">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0F172A] font-mono-num leading-none">
                    4.9★
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">928+ Reviews</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#C81E1E]" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0F172A] font-mono-num leading-none">
                    60 Min
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">Rapid Arrival</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0F172A] font-mono-num leading-none">
                    50K+
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">Visits Done</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Asymmetric Photo Montage + Express 30-Sec Dispatch Card */}
          <div className="lg:col-span-6 space-y-4">
            {/* Urban Company Style Photographic Collage */}
            <div className="grid grid-cols-12 grid-rows-1 gap-3 h-[210px] sm:h-[248px] overflow-hidden">
              <div className="col-span-7 relative h-full min-h-0 rounded-2xl overflow-hidden bg-[#F5F5F7] border border-[#E5E7EB]">
                <img
                  src="/ac-jet-wash-illustration.jpg"
                  alt="120-Bar High Pressure AC Jet Wash Service"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-left">
                  <span className="px-2 py-0.5 rounded-md bg-white/90 text-[#0F172A] text-[10px] font-bold">
                    120-Bar Jet Pump Cleaning
                  </span>
                </div>
              </div>

              <div className="col-span-5 grid grid-rows-2 gap-3 h-full min-h-0">
                <div className="relative h-full min-h-0 rounded-2xl overflow-hidden bg-[#F5F5F7] border border-[#E5E7EB]">
                  <img
                    src="/appliance-repair-illustration.jpg"
                    alt="Refrigerator & Washing Machine Doorstep Repair"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="relative h-full min-h-0 rounded-2xl overflow-hidden bg-[#F5F5F7] border border-[#E5E7EB]">
                  <img
                    src="/sameer.jpg"
                    alt="Shaik Sameer Lead Technician"
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 px-2.5 py-1.5 bg-gradient-to-t from-black/75 to-transparent text-left">
                    <span className="text-[10px] font-bold text-white">
                      Shaik Sameer · 10+ Yrs
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Express Doorstep Booking Workbench */}
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E5E7EB] p-4 sm:p-5 text-left">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                    Express 60-Min Slot Booking
                  </h2>
                  <p className="text-xs text-[#525866]">
                    ₹{cityConfig.diagnosticFee} inspection fee 100% waived upon repair approval.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E7EB] text-[11px] font-bold text-[#0F172A] shrink-0">
                  {cityConfig.name}
                </span>
              </div>

              <form onSubmit={handleQuickSubmit} className="space-y-3 pt-3.5">
                {/* Segmented Appliance Selector */}
                <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border border-[#E5E7EB]">
                  {['AC', 'Refrigerator', 'Washing Machine', 'Electrical'].map((item) => {
                    const active = appliance === item;
                    const shortLabel =
                      item === 'Washing Machine' ? 'Washer' : item === 'Refrigerator' ? 'Fridge' : item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleApplianceSwitch(item)}
                        className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition cursor-pointer truncate ${
                          active
                            ? 'bg-[#0F172A] text-white shadow-2xs'
                            : 'text-[#525866] hover:text-[#0F172A]'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Issue + Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="hero-issue"
                      className="block text-[10px] font-bold uppercase tracking-wider text-[#525866] mb-1"
                    >
                      Service / Fault
                    </label>
                    <select
                      id="hero-issue"
                      value={issue}
                      onChange={(e) => setCustomIssue(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A]"
                    >
                      {(issueOptions[appliance] || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="hero-area"
                        className="text-[10px] font-bold uppercase tracking-wider text-[#525866]"
                      >
                        Locality ({cityConfig.name})
                      </label>
                      <button
                        type="button"
                        onClick={handleHeroGpsDetect}
                        disabled={gpsDetecting}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#C81E1E] hover:underline cursor-pointer disabled:opacity-50"
                      >
                        <Navigation className="w-2.5 h-2.5" />
                        <span>{gpsDetecting ? 'GPS...' : 'Auto GPS'}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        id="hero-area"
                        value={cityConfig.localities.includes(area) ? area : '__custom__'}
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') setCustomArea(e.target.value);
                        }}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A]"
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
                  </div>
                </div>

                {gpsStatus && (
                  <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>{gpsStatus}</span>
                  </p>
                )}

                {/* Phone + Name + CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="hero-phone"
                      className="block text-[10px] font-bold uppercase tracking-wider text-[#525866] mb-1"
                    >
                      Mobile No. *
                    </label>
                    <input
                      id="hero-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit WhatsApp"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A] font-mono-num placeholder:font-sans placeholder:text-[#94A3B8]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="hero-name"
                      className="block text-[10px] font-bold uppercase tracking-wider text-[#525866] mb-1"
                    >
                      Name
                    </label>
                    <input
                      id="hero-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A] placeholder:text-[#94A3B8]"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#A91717] text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5 craft-pill-press"
                    >
                      <span>Confirm 60-Min Slot</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#C81E1E]">{formError}</p>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#525866] pt-0.5">
                  <span>Pay after job via UPI or Cash</span>
                  <a
                    href={`https://wa.me/${cityConfig.whatsappNumber}?text=${encodeURIComponent(
                      `Hi AS Refrigerations (${cityConfig.name}), I need service for my ${appliance}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline shrink-0"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp Desk</span>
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

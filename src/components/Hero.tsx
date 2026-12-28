import React, { useState, useEffect } from 'react';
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
  Zap,
  Calendar
} from 'lucide-react';
import { Language } from '../data/translations';
import { ServiceItem, detectCityFromLocation } from '../data/servicesData';
import { CityId, CITIES_DATA } from '../data/citiesData';
import {
  ActiveGeoLocation,
  SchedulePreset,
  ScheduleSelection,
  formatFriendlyDate,
  getDateIsoOffset,
  resolveReverseGeocodedLocation
} from '../services/geoLocation';

interface HeroProps {
  lang: Language;
  selectedCity?: CityId;
  onSelectCity?: (city: CityId) => void;
  activeLocation?: ActiveGeoLocation | null;
  onLocationResolved?: (loc: ActiveGeoLocation) => void;
  onExpressBook: (data: {
    appliance: string;
    issue: string;
    city?: CityId;
    area: string;
    phone: string;
    name: string;
    schedule?: ScheduleSelection;
  }) => void;
  onOpenBooking: () => void;
  onSelectCategory: (cat: ServiceItem['category']) => void;
}

export const Hero: React.FC<HeroProps> = ({
  selectedCity = 'kadapa',
  onSelectCity,
  activeLocation,
  onLocationResolved,
  onExpressBook,
  onOpenBooking,
  onSelectCategory
}) => {
  const cityConfig = CITIES_DATA[selectedCity];

  const [appliance, setAppliance] = useState('AC');
  const [customIssue, setCustomIssue] = useState<string | null>(null);
  const [customArea, setCustomArea] = useState<string | null>(null);
  const [manualAreaChosen, setManualAreaChosen] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [schedulePreset, setSchedulePreset] = useState<SchedulePreset>('express');
  const [scheduleDate, setScheduleDate] = useState<string>(() => getDateIsoOffset(0));
  const [scheduleTimeSlot, setScheduleTimeSlot] = useState<string>('Morning (9:00 AM - 12:00 PM)');

  useEffect(() => {
    if (!manualAreaChosen && activeLocation && activeLocation.city === selectedCity) {
      setCustomArea(activeLocation.locality);
      setGpsStatus(
        `${activeLocation.source === 'gps' ? 'GPS Active' : 'Auto-Located'}: ${activeLocation.displayLabel} (${CITIES_DATA[activeLocation.city].name})`
      );
    }
  }, [activeLocation, selectedCity, manualAreaChosen]);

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
        const geo = await resolveReverseGeocodedLocation(
          pos.coords.latitude,
          pos.coords.longitude
        );
        if (onSelectCity && geo.city !== selectedCity) {
          onSelectCity(geo.city);
        }
        setManualAreaChosen(false);
        setCustomArea(geo.locality);
        if (onLocationResolved) {
          onLocationResolved({
            ...geo,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            source: 'gps'
          });
        }
        setGpsDetecting(false);
        setGpsStatus(
          `GPS Active: ${geo.displayLabel} (${CITIES_DATA[geo.city].name})`
        );
      },
      () => {
        setGpsDetecting(false);
        setGpsStatus('Enable location permission or pick your area below.');
      },
      { timeout: 10000, enableHighAccuracy: true }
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
    const resolvedDate =
      schedulePreset === 'express'
        ? 'Today'
        : schedulePreset === 'today'
          ? getDateIsoOffset(0)
          : schedulePreset === 'tomorrow'
            ? getDateIsoOffset(1)
            : schedulePreset === 'next_week'
              ? getDateIsoOffset(7)
              : scheduleDate || getDateIsoOffset(0);
    const resolvedSlot =
      schedulePreset === 'express' ? 'Immediate Urgent Visit (Within 60 Mins)' : scheduleTimeSlot;

    onExpressBook({
      appliance,
      issue,
      city: detected || selectedCity,
      area: area.trim() || cityConfig.localities[0],
      phone: phone.trim(),
      name: name.trim() || 'Customer',
      schedule: {
        preset: schedulePreset,
        date: resolvedDate,
        timeSlot: resolvedSlot
      }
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
    <section className="mesh-hero-bg relative overflow-hidden border-b border-sky-100/80 pt-7 pb-12 sm:pt-12 sm:pb-16 xl:pt-9 xl:pb-12">
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute top-10 -right-24 w-80 h-80 rounded-full bg-rose-400/18 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-emerald-400/16 blur-3xl" />
      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          {/* LEFT: Signature Colorful Glossy Category Picker + Proof Strip */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-emerald-200/80 shadow-[0_6px_20px_-8px_rgba(16,185,129,0.35)] text-xs font-semibold text-[#065F46]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {selectedCity === 'kadapa'
                    ? 'Kadapa District HQ · 60-Min Doorstep Arrival'
                    : 'Bangalore (Kammanahalli) · 60-Min Doorstep Arrival'}
                </span>
              </div>

              <h1 className="text-[2rem] sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-[#0F172A]">
                Home appliance care,{' '}
                <span className="text-gradient-brand">
                  {selectedCity === 'kadapa'
                    ? 'at your doorstep in Kadapa'
                    : 'at your doorstep in Bangalore'}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-lg xl:max-w-xl 2xl:max-w-2xl">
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

            {/* Clean Glossy Marketplace Trust Numbers */}
            <div className="grid grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 pt-1 max-w-lg xl:max-w-none">
              <div className="flex items-center gap-2.5 gloss-card rounded-2xl p-2.5 sm:p-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_6px_14px_-4px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-white text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono-num leading-none whitespace-nowrap">
                    4.9★
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#475569] mt-1 truncate">956 Reviews</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 gloss-card rounded-2xl p-2.5 sm:p-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 shadow-[0_6px_14px_-4px_rgba(225,29,72,0.5)] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono-num leading-none whitespace-nowrap">
                    60 Min
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#475569] mt-1 truncate">Rapid Arrival</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 gloss-card rounded-2xl p-2.5 sm:p-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_6px_14px_-4px_rgba(16,185,129,0.5)] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono-num leading-none whitespace-nowrap">
                    50K+
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#475569] mt-1 truncate">Visits Done</div>
                </div>
              </div>

              <div className="hidden xl:flex items-center gap-2.5 gloss-card rounded-2xl p-2.5 sm:p-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono-num leading-none whitespace-nowrap">
                    30 Days
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#475569] mt-1 truncate">Warranty</div>
                </div>
              </div>
            </div>

            {/* Desktop-only Live Hubs & Transparent Guarantee Strip (balances lower-left whitespace) */}
            <div className="hidden xl:flex items-center justify-between gap-4 gloss-card rounded-2xl px-4 py-3.5 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-2.5 w-2.5 relative shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#334155] font-semibold">
                  <span>
                    <strong className="text-[#0F172A]">Kadapa HQ</strong> · 4.9★ (941)
                  </span>
                  <span className="text-slate-300">|</span>
                  <span>
                    <strong className="text-[#0F172A]">Bangalore</strong> · 5.0★ (15)
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-emerald-700">₹0 Advance · Pay via UPI After Service</span>
                </div>
              </div>
              <a
                href="#reviews"
                className="text-[11px] font-bold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
              >
                Verified Reviews →
              </a>
            </div>
          </div>

          {/* RIGHT: Asymmetric Photo Montage + Express 30-Sec Dispatch Card */}
          <div className="lg:col-span-6 space-y-4">
            {/* Urban Company Style Photographic Collage */}
            <div className="grid grid-cols-12 grid-rows-1 gap-3 h-[210px] sm:h-[248px] xl:h-[268px] 2xl:h-[296px] overflow-hidden">
              <div className="col-span-7 relative h-full min-h-0 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-[0_14px_30px_-10px_rgba(37,99,235,0.28)]">
                <img
                  src="/ac-jet-wash-illustration.jpg"
                  alt="120-Bar High Pressure AC Jet Wash Service"
                  className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent text-left">
                  <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#0F172A] text-[10px] font-bold shadow-sm">
                    120-Bar Jet Pump Cleaning
                  </span>
                </div>
              </div>

              <div className="col-span-5 grid grid-rows-2 gap-3 h-full min-h-0">
                <div className="relative h-full min-h-0 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-[0_12px_24px_-10px_rgba(16,185,129,0.25)]">
                  <img
                    src="/appliance-repair-illustration.jpg"
                    alt="Refrigerator & Washing Machine Doorstep Repair"
                    className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="relative h-full min-h-0 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-[0_12px_24px_-10px_rgba(225,29,72,0.25)]">
                  <img
                    src="/sameer.jpg"
                    alt="Shaik Sameer Lead Technician"
                    className="absolute inset-0 w-full h-full object-cover object-center hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 px-2.5 py-1.5 bg-gradient-to-t from-slate-950/80 to-transparent text-left">
                    <span className="text-[10px] font-bold text-white">
                      Shaik Sameer · 10+ Yrs
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Glossy Frosted Express Doorstep Booking Workbench */}
            <div className="gloss-card rounded-2xl p-4 sm:p-5 text-left">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-sky-100/80">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                    Express 60-Min Slot Booking
                  </h2>
                  <p className="text-xs text-[#475569]">
                    ₹{cityConfig.diagnosticFee} inspection fee 100% waived upon repair approval.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 text-[11px] font-bold text-white shrink-0 shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]">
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
                            ? 'bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]'
                            : 'text-[#475569] hover:text-[#0F172A]'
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
                        value={area}
                        onChange={(e) => {
                          setManualAreaChosen(true);
                          setCustomArea(e.target.value);
                        }}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A]"
                      >
                        {!cityConfig.localities.includes(area) && (
                          <option value={area}>GPS: {area}</option>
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

                {/* Flexible Service Timing Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#525866] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#C81E1E]" />
                      When do you need service?
                    </span>
                    {schedulePreset !== 'express' && (
                      <span className="text-[10px] font-bold text-[#0F172A] font-mono-num">
                        {formatFriendlyDate(
                          schedulePreset === 'today'
                            ? getDateIsoOffset(0)
                            : schedulePreset === 'tomorrow'
                              ? getDateIsoOffset(1)
                              : schedulePreset === 'next_week'
                                ? getDateIsoOffset(7)
                                : scheduleDate
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
                    {(
                      [
                        { id: 'express', label: '⚡ 60 Mins' },
                        { id: 'today', label: 'Today' },
                        { id: 'tomorrow', label: 'Tomorrow' },
                        { id: 'next_week', label: 'Next Week' },
                        { id: 'custom', label: 'Pick Date' }
                      ] as const
                    ).map((opt) => {
                      const active = schedulePreset === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSchedulePreset(opt.id);
                            if (opt.id === 'today') setScheduleDate(getDateIsoOffset(0));
                            if (opt.id === 'tomorrow') setScheduleDate(getDateIsoOffset(1));
                            if (opt.id === 'next_week') setScheduleDate(getDateIsoOffset(7));
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition shrink-0 cursor-pointer border ${
                            active
                              ? 'bg-gradient-to-r from-[#E11D48] to-[#F97316] text-white border-transparent shadow-[0_6px_14px_-4px_rgba(225,29,72,0.45)]'
                              : 'bg-white/90 text-[#475569] border-slate-200 hover:border-sky-300 hover:text-[#0F172A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {schedulePreset !== 'express' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 animate-fadeIn">
                      {schedulePreset === 'custom' && (
                        <input
                          type="date"
                          aria-label="Choose service date"
                          min={getDateIsoOffset(0)}
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A]"
                        />
                      )}
                      <select
                        aria-label="Preferred time slot"
                        value={scheduleTimeSlot}
                        onChange={(e) => setScheduleTimeSlot(e.target.value)}
                        className={`w-full px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F172A] focus:outline-none text-xs font-semibold text-[#0F172A] ${
                          schedulePreset !== 'custom' ? 'sm:col-span-2' : ''
                        }`}
                      >
                        <option value="Morning (9:00 AM - 12:00 PM)">Morning (9:00 AM - 12:00 PM)</option>
                        <option value="Afternoon (12:00 PM - 3:00 PM)">Afternoon (12:00 PM - 3:00 PM)</option>
                        <option value="Evening (3:00 PM - 7:00 PM)">Evening (3:00 PM - 7:00 PM)</option>
                        <option value="Evening Late (7:00 PM - 9:00 PM)">Evening Late (7:00 PM - 9:00 PM)</option>
                      </select>
                    </div>
                  )}
                </div>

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
                      className="gloss-btn-primary w-full py-2.5 px-4 rounded-xl text-white text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>
                        {schedulePreset === 'express'
                          ? 'Confirm 60-Min Slot'
                          : schedulePreset === 'tomorrow'
                            ? 'Book for Tomorrow'
                            : 'Schedule Service Slot'}
                      </span>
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

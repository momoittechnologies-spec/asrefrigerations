import React, { useState } from 'react';
import {
  Download,
  ShieldCheck,
  MapPin,
  QrCode,
  Lock,
  Bell,
  Check,
  Camera,
  ExternalLink,
  Wrench,
  X
} from 'lucide-react';
import { GooglePlayBadge } from './GooglePlayBadge';
import { CityId, CITIES_DATA } from '../data/citiesData';
import { PARTNER_TIERS } from '../data/servicesData';

interface AppDownloadShowcaseProps {
  selectedCity?: CityId;
  onApplyCoupon?: () => void;
}

export const AppDownloadShowcase: React.FC<AppDownloadShowcaseProps> = ({
  selectedCity = 'kadapa',
  onApplyCoupon
}) => {
  const cityConfig = CITIES_DATA[selectedCity];
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>(
    PARTNER_TIERS[0]?.role || 'AC Specialist Technician'
  );
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('');
  const [techArea, setTechArea] = useState(cityConfig.localities[0]);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!techPhone.trim()) return;
    const msg =
      `*TECHNICIAN PARTNER APPLICATION - AS REFRIGERATIONS (${cityConfig.name.toUpperCase()})*\n\n` +
      `Name: ${techName || 'Technician'}\n` +
      `Phone: ${techPhone}\n` +
      `Role: ${selectedTier}\n` +
      `Area: ${techArea}\n\n` +
      `Requesting onboarding to the AS Partner Dispatch Network.`;
    window.open(`https://wa.me/917815851330?text=${encodeURIComponent(msg)}`, '_blank');
    setPartnerModalOpen(false);
  };

  return (
    <section
      id="mobile-app"
      className="gloss-aurora-dark relative overflow-hidden py-16 sm:py-24 text-white scroll-mt-16"
    >
      <div className="pointer-events-none absolute -top-20 left-1/4 w-80 h-80 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 w-80 h-80 rounded-full bg-rose-500/20 blur-3xl" />
      <div id="reels" className="scroll-mt-20" />
      <div id="partners" className="scroll-mt-20" />

      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-12 relative z-10">
        {/* Clean Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 text-left">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-gradient-cool inline-block">
              Native Android Platform · Google Play &amp; Direct APK
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white mt-1.5">
              Book, Track &amp; Settle Directly on Your Phone
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
              Dedicated Kotlin Android apps for homeowners and field technicians—real-time job
              tracking, doorstep NPCI dynamic UPI checkout, and zero-SMS PIN security.
            </p>
          </div>

          {/* Concise Instagram Follower Offer Pill */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <a
              href="https://www.instagram.com/asrefrigerations.kadapa/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 hover:border-white/30 text-xs font-semibold text-white transition"
            >
              <Camera className="w-4 h-4 text-rose-400" />
              <span>@asrefrigerations.kadapa</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            {onApplyCoupon && (
                <button
                  type="button"
                  onClick={onApplyCoupon}
                  className="gloss-btn-primary px-4 py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
                >
                  Use Code INSTA100 (₹100 Off)
                </button>
            )}
          </div>
        </div>

        {/* 2-Column App Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer App */}
          <div className="gloss-dark-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-left transition">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src="/as-logo-square.png"
                    alt="AS Refrigerations Customer App"
                    className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      For Homeowners
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                      AS Refrigerations App
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono-num font-bold text-emerald-300 whitespace-nowrap shrink-0">
                  v1.0.16 · 15.3 MB
                </span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                Schedule 60-minute AC, refrigerator, or washing machine visits, track your assigned
                technician live, and pay via 0% fee dynamic UPI QR on completion.
              </p>

              <div className="grid grid-cols-2 gap-2.5 mb-6 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>7-Stage Live Tracker</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>NPCI Dynamic UPI QR</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Kadapa &amp; Bangalore</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>4-Digit PIN Privacy</span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <GooglePlayBadge
                url="https://play.google.com/store/apps/details?id=com.asrefrigerations.customer"
                width="176px"
                height="51px"
                className="w-[176px] h-auto"
              />

              <a
                href="/downloads/as-refrigerations-customer.apk"
                download="as-refrigerations-customer.apk"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/35 text-xs font-semibold text-slate-200 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Direct APK (15.3 MB)</span>
              </a>
            </div>
          </div>

          {/* Partner App */}
          <div className="gloss-dark-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-left transition">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src="/as-logo-square.png"
                    alt="AS Partner Technician App"
                    className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      For Certified Technicians
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                      AS Partner App
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-[11px] font-mono-num font-bold text-amber-300 whitespace-nowrap shrink-0">
                  v1.0.22 · 9.2 MB
                </span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                Field dispatch, customer GPS navigation, delegated assignment management, live
                billing quotes, and instant digital UPI settlement for AS partner technicians.
              </p>

              <div className="grid grid-cols-2 gap-2.5 mb-6 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Real-Time Leads Radar</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Direct Job Delegation</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>0% Per-Job Commission</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Verified KYC Profiles</span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <GooglePlayBadge
                url="https://play.google.com/store/apps/details?id=com.asrefrigerations.partner"
                width="176px"
                height="51px"
                className="w-[176px] h-auto"
                analyticsLabel="Google Play Partner App"
              />

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/downloads/as-refrigerations-partner.apk"
                  download="as-refrigerations-partner.apk"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 hover:border-white/35 text-xs font-semibold text-slate-200 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>APK (9.2 MB)</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#111318] text-xs font-bold transition cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Join Network</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Concise Platform Spec Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 text-left">
          {[
            { icon: <MapPin className="w-4 h-4 text-emerald-400" />, title: 'GPS Doorstep Routing', desc: 'Meter-level location sharing' },
            { icon: <QrCode className="w-4 h-4 text-amber-400" />, title: 'NPCI Dynamic QR', desc: 'Pay via GPay or PhonePe' },
            { icon: <Lock className="w-4 h-4 text-sky-400" />, title: 'Zero SMS Cost Auth', desc: 'Encrypted local PIN login' },
            { icon: <Bell className="w-4 h-4 text-rose-400" />, title: 'Instant Alerts', desc: 'Live dispatch notifications' }
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex items-start gap-3"
            >
              <div className="mt-0.5 shrink-0">{item.icon}</div>
              <div>
                <div className="text-xs font-bold text-white">{item.title}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Partner Application Modal */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-[#111318] rounded-2xl max-w-md w-full p-6 text-left shadow-2xl border border-[#E6E3DC] relative animate-fadeIn">
            <button
              type="button"
              onClick={() => setPartnerModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3F1EB] hover:bg-[#E6E3DC] flex items-center justify-center cursor-pointer"
              aria-label="Close partner form"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-extrabold text-[#111318]">
              Apply to AS Partner Network
            </h3>
            <p className="text-xs text-[#525866] mt-1 mb-5">
              Zero per-job commission for experienced AC, refrigerator &amp; washing machine technicians in {cityConfig.name}.
            </p>

            <form onSubmit={handlePartnerSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1">
                  WhatsApp Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={techPhone}
                  onChange={(e) => setTechPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1">
                  Primary Trade
                </label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] text-sm"
                >
                  {PARTNER_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.role}>
                      {tier.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-1">
                  Preferred Territory
                </label>
                <select
                  value={techArea}
                  onChange={(e) => setTechArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] text-sm"
                >
                  {cityConfig.localities.slice(0, 12).map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#111318] hover:bg-[#C81E1E] text-white text-sm font-bold transition cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Send Application on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

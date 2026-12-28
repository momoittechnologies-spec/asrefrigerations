import React from 'react';
import {
  ShieldCheck,
  Clock,
  Wrench,
  Award,
  MapPin,
  Check,
  ArrowRight,
  Building2,
  Phone
} from 'lucide-react';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface WhyChooseUsProps {
  lang: Language;
  selectedCity?: CityId;
  onOpenBooking: () => void;
}

export const WhyChooseUs: React.FC<WhyChooseUsProps> = ({
  selectedCity = 'kadapa',
  onOpenBooking
}) => {
  const cityConfig = CITIES_DATA[selectedCity];

  const pillars = [
    {
      icon: <ShieldCheck className="w-4 h-4 text-[#15803D]" />,
      title: 'Upfront Rate Card Before Work Begins',
      desc: `Every inspection begins with a physical check using manifold gauges. You approve the exact quote before repair; the ₹${cityConfig.diagnosticFee} visit charge is waived.`
    },
    {
      icon: <Wrench className="w-4 h-4 text-[#C81E1E]" />,
      title: 'Pure Factory-Sealed Refrigerants',
      desc: 'Zero adulterated gas blends. We pull nitrogen leak & vacuum checks before charging R-32, R-410A, R-22, R-134a, or R-600a.'
    },
    {
      icon: <Award className="w-4 h-4 text-[#111318]" />,
      title: 'Genuine OEM Spares On Board',
      desc: 'Capacitors, relays, sensors, and drain pumps stocked directly from factory distributors so most faults finish in one visit.'
    },
    {
      icon: <Clock className="w-4 h-4 text-[#111318]" />,
      title: '30-Day Written Service Warranty',
      desc: 'If a repaired issue recurs within 30 days, our lead technician returns and resolves the fault with zero repeat labor charge.'
    }
  ];

  return (
    <section
      id="why-us"
      className="mesh-section-warm relative overflow-hidden py-14 sm:py-20 border-b border-orange-100/70 scroll-mt-16"
    >
      <div id="location" className="scroll-mt-20" />
      <div id="amc" className="scroll-mt-20" />

      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-left">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C81E1E]">
              {selectedCity === 'kadapa'
                ? 'AS Cover Promise · Mariapuram Flagship Workshop'
                : 'AS Cover Promise · Kammanahalli Branch Hub'}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] mt-1.5">
              Workshop Standards. Marketplace Convenience.
            </h2>
            <p className="text-sm sm:text-base text-[#525866] mt-2">
              {selectedCity === 'kadapa'
                ? 'Founded by Master Technician Shaik Sameer in 2014, AS Refrigerations has completed over 50,000 home and commercial visits across Kadapa district.'
                : 'Extending a decade of proven HVAC craftsmanship from Kadapa HQ to Kammanahalli, Kalyan Nagar, Banaswadi, and surrounding neighborhoods.'}
            </p>
          </div>

          <a
            href={`https://maps.google.com/?q=${cityConfig.googleMapsQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E6E3DC] hover:border-[#111318]/40 text-xs font-semibold text-[#111318] transition self-start lg:self-auto"
          >
            <MapPin className="w-3.5 h-3.5 text-[#C81E1E]" />
            <span>Open {cityConfig.name} Hub on Maps</span>
          </a>
        </div>

        {/* 2-Column Real Photography + Engineering Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Clean Real Photography Pair */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <figure className="gloss-card rounded-2xl overflow-hidden craft-surface-hover">
              <div className="aspect-[4/3] overflow-hidden bg-sky-100">
                <img
                  src="/shop-front.jpg"
                  alt={`${cityConfig.workshopName} - AS Refrigerations`}
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  loading="lazy"
                />
              </div>
              <figcaption className="p-4 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#525866]">
                  {cityConfig.name} Service Center
                </div>
                <div className="text-sm font-bold text-[#111318] leading-snug">
                  {cityConfig.workshopName}
                </div>
                <p className="text-xs text-[#525866] leading-relaxed">
                  {cityConfig.workshopAddress}
                </p>
              </figcaption>
            </figure>

            <figure className="gloss-card rounded-2xl overflow-hidden craft-surface-hover">
              <div className="aspect-[4/3] overflow-hidden bg-rose-100">
                <img
                  src="/sameer.jpg"
                  alt="Founder and Master HVAC Technician Shaik Sameer"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  loading="lazy"
                />
              </div>
              <figcaption className="p-4 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#525866]">
                  Founder &amp; Lead Engineer
                </div>
                <div className="text-sm font-bold text-[#111318] leading-snug">
                  Shaik Sameer · 10+ Years
                </div>
                <p className="text-xs text-[#525866] leading-relaxed">
                  Over 50,000+ completed installations, compressor overhauls, and annual AMCs.
                </p>
              </figcaption>
            </figure>
          </div>

          {/* Right: 4 Service Standards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="bg-[#F5F5F7] border border-[#E5E7EB] rounded-2xl p-5 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] leading-snug">{item.title}</h3>
                <p className="text-xs text-[#525866] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Integrated Annual Maintenance (AMC) Strip */}
        <div className="bg-[#F5F5F7] border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C81E1E]">
                <Building2 className="w-3.5 h-3.5" />
                <span>Annual Maintenance Contracts (AMC)</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#111318] tracking-tight">
                Residential &amp; Commercial Cooling Protection
              </h3>
              <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
                Zero-breakdown preventive scheduling for {cityConfig.name} villas, clinics, banks,
                retail showrooms, and educational campuses.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-white border border-[#E5E7EB] flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Home Comfort Plan
                  </div>
                  <div className="text-sm font-bold text-[#0F172A]">
                    2 Pre-Summer Jet Washes + Priority Breakdown Support
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Zero consultation fee all year</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition cursor-pointer"
                >
                  <span>Enroll Residential AMC</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E5E7EB] flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#C81E1E] uppercase tracking-wider">
                    Commercial &amp; Clinic Tier
                  </div>
                  <div className="text-sm font-bold text-[#0F172A]">
                    Quarterly Preventive De-Scaling &amp; 60-Min SLA
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Dedicated lead technician &amp; GST billing</span>
                  </div>
                </div>
                <a
                  href={`tel:+${cityConfig.phoneRaw}`}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] hover:border-[#0F172A] text-[#0F172A] text-xs font-semibold transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
                  <span>Request Site Inspection</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

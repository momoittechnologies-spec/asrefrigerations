import React, { useState, useMemo } from 'react';
import {
  Wind,
  Refrigerator,
  Waves,
  Zap,
  Building2,
  Check,
  Clock,
  ArrowRight,
  Stethoscope,
  Calculator,
  SlidersHorizontal,
  ShieldCheck,
  AlertCircle,
  Search,
  X,
  Star,
  Plus
} from 'lucide-react';
import { ServiceItem, getServicesForCity } from '../data/servicesData';
import { CityId, CITIES_DATA } from '../data/citiesData';
import { Language } from '../data/translations';
import {
  DaikinLogo,
  VoltasLogo,
  LgLogo,
  SamsungLogo,
  BlueStarLogo,
  HitachiLogo,
  CarrierLogo,
  WhirlpoolLogo,
  BoschLogo,
  IfbLogo,
  HaierLogo,
  GodrejLogo,
  PanasonicLogo,
  LloydLogo,
  MitsubishiLogo,
  OGeneralLogo,
  SiemensLogo,
  LiebherrLogo
} from './BrandLogos';

interface ServiceHubProps {
  lang: Language;
  selectedCity?: CityId;
  activeCategory: ServiceItem['category'] | 'all';
  onSelectCategory: (cat: ServiceItem['category'] | 'all') => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  onBookService: (service: ServiceItem) => void;
  onBookEstimatedService: (service: ServiceItem, quantity: number, total: number) => void;
  onBookDiagnosticIssue: (service: ServiceItem, issueTitle: string) => void;
}

interface SymptomItem {
  id: string;
  category: 'ac' | 'fridge' | 'wm';
  symptom: string;
  likelyCause: string;
  severity: 'high' | 'medium';
  estimatedCost: string;
  recommendedServiceId: string;
  tip: string;
}

const SYMPTOMS: SymptomItem[] = [
  {
    id: 'ac-1',
    category: 'ac',
    symptom: 'AC running continuously but blowing warm / room-temperature air',
    likelyCause:
      'Low refrigerant (R-32 or R-410A) from coil/flare leak, or weak outdoor dual-run capacitor.',
    severity: 'high',
    estimatedCost: '₹650 – ₹3,200',
    recommendedServiceId: 'ac-gas-32',
    tip: 'Switch off the AC to avoid overheating the compressor motor.'
  },
  {
    id: 'ac-2',
    category: 'ac',
    symptom: 'Water dripping or leaking inside the room from indoor unit',
    likelyCause: 'Condensate drain line blocked with biofilm/dust, or tilted drain tray.',
    severity: 'medium',
    estimatedCost: '₹1,000 (Included in Jet Wash)',
    recommendedServiceId: 'ac-water-leak',
    tip: 'A 120-bar jet wash flushes both the evaporator coil and drain line completely.'
  },
  {
    id: 'ac-3',
    category: 'ac',
    symptom: 'Foul smell or weak airflow from indoor blower',
    likelyCause: 'Fungal growth, mould, and compacted dust blocking cooling coil fins.',
    severity: 'medium',
    estimatedCost: '₹1,200 (Foam Wash)',
    recommendedServiceId: 'ac-foam-wash',
    tip: 'Antibacterial foam removes microbial buildup and restores airflow efficiency.'
  },
  {
    id: 'fridge-1',
    category: 'fridge',
    symptom: 'Freezer works fine, but lower refrigerator section stays warm',
    likelyCause: 'Defrost heater element, bi-metal thermostat, or air damper jammed with frost.',
    severity: 'medium',
    estimatedCost: '₹350 visit + parts quote',
    recommendedServiceId: 'fridge-visit',
    tip: 'Common in double-door frost-free refrigerators; repaired doorstep in ~45 mins.'
  },
  {
    id: 'fridge-2',
    category: 'fridge',
    symptom: 'No cooling in freezer or fridge; compressor silent or clicking',
    likelyCause: 'Failed PTC relay/OLP starter, compressor burnout, or R134a/R600a gas leak.',
    severity: 'high',
    estimatedCost: '₹1,800 – ₹2,400',
    recommendedServiceId: 'fridge-single-134',
    tip: 'Unplug immediately if you hear repeated clicking every 3–5 minutes.'
  },
  {
    id: 'wm-1',
    category: 'wm',
    symptom: 'Drum not spinning or motor hums with wet clothes inside',
    likelyCause: 'Loose/snapped drive belt, weak spin capacitor, or lid switch fault.',
    severity: 'high',
    estimatedCost: '₹350 visit + part',
    recommendedServiceId: 'wm-visit',
    tip: 'Technicians carry universal drive belts and capacitors on service bikes.'
  },
  {
    id: 'wm-2',
    category: 'wm',
    symptom: 'Water not draining out (OE / E20 error code on display)',
    likelyCause: 'Coins or lint obstructing the coin-trap filter or blocked drain pump motor.',
    severity: 'medium',
    estimatedCost: '₹350 – ₹1,100',
    recommendedServiceId: 'wm-pcb-repair',
    tip: 'Check the lower front drain trap cap first; if clear, pump motor needs testing.'
  }
];

const OEM_BRAND_LOGOS: { id: string; name: string; render: () => React.ReactNode }[] = [
  { id: 'daikin', name: 'Daikin', render: () => <DaikinLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'voltas', name: 'Voltas', render: () => <VoltasLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'lg', name: 'LG', render: () => <LgLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'samsung', name: 'Samsung', render: () => <SamsungLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'bluestar', name: 'Blue Star', render: () => <BlueStarLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'hitachi', name: 'Hitachi', render: () => <HitachiLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'carrier', name: 'Carrier', render: () => <CarrierLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'whirlpool', name: 'Whirlpool', render: () => <WhirlpoolLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'bosch', name: 'Bosch', render: () => <BoschLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'ifb', name: 'IFB', render: () => <IfbLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'haier', name: 'Haier', render: () => <HaierLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'godrej', name: 'Godrej', render: () => <GodrejLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'panasonic', name: 'Panasonic', render: () => <PanasonicLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'lloyd', name: 'Lloyd', render: () => <LloydLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'mitsubishi', name: 'Mitsubishi Electric', render: () => <MitsubishiLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'ogeneral', name: 'O General', render: () => <OGeneralLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'siemens', name: 'Siemens', render: () => <SiemensLogo className="h-5 sm:h-6 w-auto" /> },
  { id: 'liebherr', name: 'Liebherr', render: () => <LiebherrLogo className="h-5 sm:h-6 w-auto" /> }
];

export const ServiceHub: React.FC<ServiceHubProps> = ({
  selectedCity = 'kadapa',
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchQueryChange,
  onBookService,
  onBookEstimatedService,
  onBookDiagnosticIssue
}) => {
  const cityConfig = CITIES_DATA[selectedCity];
  const cityServices = useMemo(() => getServicesForCity(selectedCity), [selectedCity]);

  const [hubMode, setHubMode] = useState<'rates' | 'diagnostics' | 'estimator'>('rates');
  const [localSearch, setLocalSearch] = useState<string>('');
  const effectiveSearch = searchQuery !== undefined ? searchQuery : localSearch;
  const setEffectiveSearch = (val: string) => {
    if (onSearchQueryChange) {
      onSearchQueryChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const filterCat = activeCategory;

  // Diagnostics state
  const [diagCat, setDiagCat] = useState<'ac' | 'fridge' | 'wm'>('ac');
  const [activeSymptomId, setActiveSymptomId] = useState<string>('ac-1');

  // Estimator state
  const [estCat, setEstCat] = useState<ServiceItem['category']>('ac');
  const estAvailable = useMemo(
    () => cityServices.filter((s) => s.category === estCat),
    [cityServices, estCat]
  );
  const [estServiceId, setEstServiceId] = useState<string>('ac-jet-wash');
  const [estQty, setEstQty] = useState<number>(1);
  const [addFoam, setAddFoam] = useState<boolean>(false);
  const [addNitrogen, setAddNitrogen] = useState<boolean>(false);

  const selectedEstService =
    cityServices.find((s) => s.id === estServiceId && s.category === estCat) ||
    estAvailable[0] ||
    cityServices[0];

  const isQuoteOnly = selectedEstService.price <= 0;
  const estSubtotal = isQuoteOnly ? 0 : selectedEstService.price * estQty;
  const estTotal = isQuoteOnly
    ? 0
    : estSubtotal + (addFoam ? 300 * estQty : 0) + (addNitrogen ? 450 * estQty : 0);

  const filteredServices = useMemo(() => {
    const byCategory =
      filterCat === 'all' ? cityServices : cityServices.filter((s) => s.category === filterCat);
    const q = effectiveSearch.trim().toLowerCase();
    if (!q) return byCategory;
    return byCategory.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.replace('_', ' ').toLowerCase().includes(q)
    );
  }, [cityServices, filterCat, effectiveSearch]);

  const mostBookedServices = useMemo(
    () => cityServices.filter((s) => s.popular).slice(0, 3),
    [cityServices]
  );

  const categories: { id: ServiceItem['category'] | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Services', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'ac', label: 'AC Service & Gas', icon: <Wind className="w-4 h-4" /> },
    { id: 'fridge', label: 'Refrigerators', icon: <Refrigerator className="w-4 h-4" /> },
    { id: 'washing_machine', label: 'Washing Machines', icon: <Waves className="w-4 h-4" /> },
    { id: 'electrical', label: 'Geyser & Electrical', icon: <Zap className="w-4 h-4" /> },
    { id: 'amc', label: 'Annual AMC Plans', icon: <Building2 className="w-4 h-4" /> }
  ];

  const diagFiltered = SYMPTOMS.filter((s) => s.category === diagCat);
  const activeSymptom =
    SYMPTOMS.find((s) => s.id === activeSymptomId && s.category === diagCat) || diagFiltered[0];

  return (
    <>
      {/* Responsive Glossy OEM Brand Logo Card Marquee */}
      <div className="bg-gradient-to-r from-sky-50/80 via-white to-rose-50/70 border-b border-sky-100/80 py-4 sm:py-5 overflow-hidden">
        <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
          <div className="flex items-center justify-between sm:block shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
              Authorized Multi-Brand Care
            </span>
            <span className="text-[10px] font-semibold text-[#94A3B8] sm:mt-0.5 block">
              18+ OEM Appliance Brands
            </span>
          </div>
          <div className="relative flex-1 overflow-hidden w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-10 bg-gradient-to-r from-white to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-10 bg-gradient-to-l from-white to-transparent z-10" />
            <div className="animate-marquee-slow items-center gap-3 sm:gap-4 py-0.5">
              {[...OEM_BRAND_LOGOS, ...OEM_BRAND_LOGOS].map((brand, idx) => (
                <div
                  key={`${brand.id}-${idx}`}
                  title={brand.name}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-white/90 backdrop-blur-md border border-white shadow-[0_6px_16px_-8px_rgba(37,99,235,0.2)] hover:border-sky-300/80 hover:-translate-y-0.5 transition flex items-center justify-center shrink-0 min-w-[104px] sm:min-w-[126px]"
                >
                  {brand.render()}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Glossy Colorful Split Marketplace & Tools */}
      <section
        id="services"
        className="mesh-section-cool relative overflow-hidden py-12 sm:py-16 border-b border-sky-100/80 scroll-mt-16"
      >
        <div id="calculator" className="scroll-mt-20" />
        <div id="diagnostics" className="scroll-mt-20" />

        <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-8">
          {/* Header Row + Workbench Mode Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="text-left max-w-2xl">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#C81E1E]">
                {cityConfig.name} Rate Card &amp; Service Menu
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A] mt-1">
                Book Services at Fixed Upfront Prices
              </h2>
              <p className="text-sm sm:text-base text-[#525866] mt-1.5">
                Standardized {cityConfig.name} pricing, genuine spare parts, and a 30-day warranty.
                Inspection fee (₹{cityConfig.diagnosticFee}) is adjusted into your bill.
              </p>
            </div>

            {/* Glossy Segmented Workbench Switcher */}
            <div className="inline-flex p-1.5 rounded-2xl bg-white/80 backdrop-blur-xl border border-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.22)] self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setHubMode('rates')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hubMode === 'rates'
                    ? 'gloss-btn-cool text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Service Menu</span>
              </button>

              <button
                type="button"
                onClick={() => setHubMode('diagnostics')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hubMode === 'diagnostics'
                    ? 'gloss-btn-cool text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Symptom Check</span>
              </button>

              <button
                type="button"
                onClick={() => setHubMode('estimator')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hubMode === 'estimator'
                    ? 'gloss-btn-cool text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Cost Estimator</span>
              </button>
            </div>
          </div>

          {/* MODE 1: URBAN COMPANY SPLIT CATALOGUE */}
          {hubMode === 'rates' && (
            <div className="space-y-8">
              {/* Mobile Horizontal Category Strip */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? cityServices.length
                      : cityServices.filter((s) => s.category === cat.id).length;
                  const active = filterCat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onSelectCategory(cat.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition shrink-0 cursor-pointer border craft-pill-press ${
                        active
                          ? 'gloss-btn-cool text-white border-transparent'
                          : 'bg-white text-[#525866] border-[#E5E7EB]'
                      }`}
                    >
                      {cat.icon}
                      <span>{cat.label}</span>
                      <span
                        className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded-full ${
                          active ? 'bg-white/15 text-white' : 'bg-[#F5F5F7] text-[#525866]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* DESKTOP LEFT STICKY CATEGORY SIDEBAR */}
                <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-4">
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3 space-y-1 text-left">
                    <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Browse Categories
                    </div>
                    {categories.map((cat) => {
                      const count =
                        cat.id === 'all'
                          ? cityServices.length
                          : cityServices.filter((s) => s.category === cat.id).length;
                      const active = filterCat === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => onSelectCategory(cat.id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'gloss-btn-cool text-white shadow-sm'
                              : 'text-[#334155] hover:bg-[#F5F5F7] hover:text-[#0F172A]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="shrink-0">{cat.icon}</span>
                            <span className="truncate">{cat.label}</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono-num px-2 py-0.5 rounded-full shrink-0 ${
                              active ? 'bg-white/15 text-white' : 'bg-[#F5F5F7] text-[#64748B]'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Mini UC Promise Box */}
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 text-left space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>AS Verified Promise</span>
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-[#525866]">
                      <li className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Upfront rates before work starts</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>30-day warranty on every fix</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>₹{cityConfig.diagnosticFee} visit waived on repair</span>
                      </li>
                    </ul>
                  </div>
                </aside>

                {/* RIGHT SERVICE CARDS & MOST BOOKED */}
                <div className="lg:col-span-9 space-y-6">
                  {/* Search Toolbar */}
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-left">
                      <div className="text-xs font-bold text-[#0F172A]">
                        Showing {filteredServices.length}{' '}
                        {filterCat === 'all' ? 'total services' : 'selected category services'} in{' '}
                        {cityConfig.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        Tap Book on any package to select your preferred doorstep slot
                      </div>
                    </div>

                    <div className="relative w-full sm:w-72 shrink-0">
                      <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={effectiveSearch}
                        onChange={(e) => setEffectiveSearch(e.target.value)}
                        placeholder="Search jet wash, gas, PCB..."
                        aria-label="Search service rates"
                        className="w-full pl-9 pr-9 py-2 bg-[#F5F5F7] focus:bg-white border border-[#E5E7EB] focus:border-[#0F172A] rounded-xl text-xs font-medium text-[#0F172A] placeholder-[#64748B] focus:outline-none transition"
                      />
                      {effectiveSearch && (
                        <button
                          type="button"
                          onClick={() => setEffectiveSearch('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Most Booked Strip */}
                  {!effectiveSearch.trim() && filterCat === 'all' && mostBookedServices.length > 0 && (
                    <div className="space-y-3 text-left">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                          Most Booked in {cityConfig.name}
                        </h3>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          4.9★ Avg Customer Rating
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        {mostBookedServices.map((svc) => (
                          <div
                            key={`popular-${svc.id}`}
                            className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between gap-3 craft-surface-hover"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A]">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  4.9
                                </span>
                                <span className="text-[11px] font-medium text-[#64748B] font-mono-num">
                                  {svc.duration}
                                </span>
                              </div>
                              <div className="text-sm font-bold text-[#0F172A] leading-snug">
                                {svc.name}
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                              <span className="text-base font-extrabold text-[#0F172A] font-mono-num">
                                {svc.price > 0 ? `₹${svc.price.toLocaleString('en-IN')}` : 'Quote'}
                              </span>
                              <button
                                type="button"
                                onClick={() => onBookService(svc)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg gloss-btn-cool text-white text-xs font-bold cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Main Service Catalog Cards */}
                  {filteredServices.length === 0 ? (
                    <div className="craft-surface rounded-2xl p-10 text-center space-y-3">
                      <p className="text-base font-bold text-[#0F172A]">
                        No matching service rates found for &ldquo;{effectiveSearch}&rdquo;
                      </p>
                      <p className="text-xs text-[#525866]">
                        Reset search or switch back to All Services to view every fixed {cityConfig.name} rate.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEffectiveSearch('');
                          onSelectCategory('all');
                        }}
                        className="px-4 py-2 rounded-xl gloss-btn-cool text-white text-xs font-semibold cursor-pointer"
                      >
                        Show All Services
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredServices.map((svc) => (
                        <article
                          key={svc.id}
                          className="craft-surface craft-surface-hover rounded-2xl p-5 flex flex-col justify-between text-left"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F5F5F7] text-[#525866]">
                                {svc.category.replace('_', ' ')}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] font-mono-num">
                                <Clock className="w-3 h-3" />
                                {svc.duration}
                              </span>
                            </div>

                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                                {svc.name}
                              </h3>
                              {svc.popular && (
                                <span className="px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-[10px] font-bold text-[#C81E1E] shrink-0">
                                  Bestseller
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-[#525866] leading-relaxed mt-1.5 line-clamp-2">
                              {svc.description}
                            </p>

                            <ul className="space-y-1.5 mt-3.5 pt-3.5 border-t border-[#F1F5F9]">
                              {svc.features.slice(0, 3).map((feat, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-[#334155]">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#F1F5F9]">
                            <div>
                              <span className="text-[11px] text-[#64748B] block">
                                {svc.price > 0 ? 'Standard Rate' : 'Inspection Quote'}
                              </span>
                              <span className="text-xl font-extrabold text-[#0F172A] font-mono-num">
                                {svc.price > 0 ? `₹${svc.price.toLocaleString('en-IN')}` : 'On Inspection'}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onBookService(svc)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer craft-pill-press inline-flex items-center gap-1.5 ${
                                svc.popular
                                  ? 'gloss-btn-primary text-white'
                                  : 'bg-sky-50/90 hover:bg-gradient-to-r hover:from-[#0EA5E9] hover:to-[#2563EB] text-[#0F172A] hover:text-white border border-sky-200/80'
                              }`}
                            >
                              <span>Book</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* Engineering Standard Spotlight Card */}
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
                    <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden bg-[#F5F5F7]">
                      <img
                        src="/ac-jet-wash-illustration.jpg"
                        alt="High Pressure 120-Bar Jet Pump AC Cleaning with Waterproof Jacket"
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="lg:col-span-7 p-6 sm:p-7 text-left space-y-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#C81E1E]">
                        Engineering Standard · 120-Bar Jet Wash
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight">
                        Why High-Pressure Foam Jet Wash Delivers Twice the Cooling
                      </h3>
                      <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
                        Technicians mount a waterproof catchment jacket, apply coil-safe
                        antibacterial foam, and flush deep evaporator fins and drain lines at
                        controlled pressure—zero wall stains and cooler airflow.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-[11px] font-semibold text-[#0F172A]">
                        <div className="p-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB]">
                          Waterproof Jacket Shield
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB]">
                          Coil &amp; Drain Flushed
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] col-span-2 sm:col-span-1">
                          Lower Power Draw
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: SYMPTOM CHECKER */}
          {hubMode === 'diagnostics' && (
            <div className="craft-surface rounded-2xl p-6 sm:p-8 text-left">
              <div className="flex flex-wrap items-center gap-2 mb-6 pb-5 border-b border-[#E5E7EB]">
                {[
                  { id: 'ac', label: 'Air Conditioners', first: 'ac-1' },
                  { id: 'fridge', label: 'Refrigerators', first: 'fridge-1' },
                  { id: 'wm', label: 'Washing Machines', first: 'wm-1' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDiagCat(tab.id as 'ac' | 'fridge' | 'wm');
                      setActiveSymptomId(tab.first);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                      diagCat === tab.id
                        ? 'gloss-btn-cool text-white border-transparent'
                        : 'bg-[#F5F5F7] text-[#525866] border-[#E5E7EB] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-2">
                    Select what you observe
                  </div>
                  {diagFiltered.map((item) => {
                    const selected = activeSymptom.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSymptomId(item.id)}
                        className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition cursor-pointer ${
                          selected
                            ? 'bg-[#F5F5F7] border-[#0F172A] text-[#0F172A]'
                            : 'bg-white border-[#E5E7EB] text-[#525866] hover:border-[#0F172A]/40'
                        }`}
                      >
                        {item.symptom}
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7 bg-[#F5F5F7] border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        activeSymptom.severity === 'high'
                          ? 'bg-red-50 text-[#C81E1E] border border-red-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      {activeSymptom.severity === 'high' ? 'Priority Inspection' : 'Standard Service'}
                    </span>

                    <span className="text-sm font-extrabold text-[#0F172A] font-mono-num">
                      Est. {activeSymptom.estimatedCost}
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#525866]">
                      Likely Technical Cause
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-[#0F172A] mt-1">
                      {activeSymptom.likelyCause}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB] text-xs text-[#525866] flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F172A]">Technician Tip:</strong> {activeSymptom.tip}
                    </span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#525866]">
                      ₹{cityConfig.diagnosticFee} inspection fee waived when you proceed.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const svc =
                          cityServices.find((s) => s.id === activeSymptom.recommendedServiceId) ||
                          cityServices[0];
                        onBookDiagnosticIssue(svc, activeSymptom.symptom);
                      }}
                      className="px-5 py-2.5 rounded-xl gloss-btn-primary text-white text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Book Recommended Fix</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: MULTI-UNIT ESTIMATOR */}
          {hubMode === 'estimator' && (
            <div className="craft-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 text-left">
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-2">
                    1. Appliance Category
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F5F5F7] p-1 rounded-xl border border-[#E5E7EB]">
                    {[
                      { id: 'ac', label: 'AC' },
                      { id: 'fridge', label: 'Fridge' },
                      { id: 'washing_machine', label: 'Washer' },
                      { id: 'electrical', label: 'Electrical' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          const cat = tab.id as ServiceItem['category'];
                          setEstCat(cat);
                          const first = cityServices.find((s) => s.category === cat);
                          if (first) setEstServiceId(first.id);
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          estCat === tab.id
                            ? 'bg-white text-[#0F172A] shadow-2xs border border-[#E5E7EB]'
                            : 'text-[#525866] hover:text-[#0F172A]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#525866] mb-2">
                    2. Choose Service Package
                  </label>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {estAvailable.map((svc) => (
                      <label
                        key={svc.id}
                        className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                          selectedEstService.id === svc.id
                            ? 'bg-[#F5F5F7] border-[#0F172A]'
                            : 'bg-white border-[#E5E7EB] hover:border-[#0F172A]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="hub-estimator-service"
                            checked={selectedEstService.id === svc.id}
                            onChange={() => setEstServiceId(svc.id)}
                            className="w-4 h-4 accent-[#C81E1E]"
                          />
                          <div>
                            <div className="text-sm font-semibold text-[#0F172A]">{svc.name}</div>
                            <div className="text-xs text-[#525866]">{svc.duration}</div>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#0F172A] font-mono-num">
                          {svc.price > 0 ? `₹${svc.price}` : 'Quote'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E7EB]">
                  <div>
                    <div className="text-xs font-bold text-[#0F172A]">Number of Units</div>
                    <div className="text-[11px] text-[#525866]">
                      Servicing multiple units in one visit saves time
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-3 bg-[#F5F5F7] px-2 py-1 rounded-xl border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => setEstQty((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E5E7EB] font-bold text-[#0F172A] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold font-mono-num">
                      {estQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEstQty((q) => Math.min(20, q + 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E5E7EB] font-bold text-[#0F172A] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {estCat === 'ac' && !isQuoteOnly && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] cursor-pointer text-xs">
                      <span className="font-semibold text-[#0F172A]">Antibacterial Foam (+₹300/u)</span>
                      <input
                        type="checkbox"
                        checked={addFoam}
                        onChange={(e) => setAddFoam(e.target.checked)}
                        className="w-4 h-4 accent-[#C81E1E]"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] cursor-pointer text-xs">
                      <span className="font-semibold text-[#0F172A]">Nitrogen Leak Test (+₹450/u)</span>
                      <input
                        type="checkbox"
                        checked={addNitrogen}
                        onChange={(e) => setAddNitrogen(e.target.checked)}
                        className="w-4 h-4 accent-[#C81E1E]"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Live Summary Pane */}
              <div className="lg:col-span-5 gloss-aurora-dark text-white p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Estimated Invoice Summary
                  </div>
                  <h3 className="text-lg font-bold text-white">{selectedEstService.name}</h3>

                  <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Base Rate × {estQty}</span>
                      <span className="font-mono-num font-semibold text-white">
                        {isQuoteOnly ? 'On Inspection' : `₹${estSubtotal.toLocaleString('en-IN')}`}
                      </span>
                    </div>
                    {addFoam && !isQuoteOnly && (
                      <div className="flex justify-between text-slate-300">
                        <span>Antibacterial Foam × {estQty}</span>
                        <span className="font-mono-num font-semibold text-white">
                          ₹{(300 * estQty).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    {addNitrogen && !isQuoteOnly && (
                      <div className="flex justify-between text-slate-300">
                        <span>Nitrogen Leak Check × {estQty}</span>
                        <span className="font-mono-num font-semibold text-white">
                          ₹{(450 * estQty).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-emerald-400">
                      <span>Visit Fee (₹{cityConfig.diagnosticFee})</span>
                      <span className="font-semibold">Waived on Repair</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-white/10 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-400">Estimated Total</span>
                    <span className="text-3xl font-extrabold font-mono-num text-white">
                      {isQuoteOnly ? 'Custom Quote' : `₹${estTotal.toLocaleString('en-IN')}`}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookEstimatedService(selectedEstService, estQty, estTotal)}
                    className="w-full py-3.5 px-5 rounded-xl gloss-btn-primary text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Book This Estimate</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

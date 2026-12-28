import React, { useState } from 'react';
import { Star, ShieldCheck, ExternalLink } from 'lucide-react';
import { getReviewsForCity, GMB_PROFILES, TOTAL_GOOGLE_REVIEWS } from '../data/servicesData';
import { CityId } from '../data/citiesData';
import { Language } from '../data/translations';

interface GoogleReviewsProps {
  lang: Language;
  selectedCity?: CityId;
}

export const GoogleReviews: React.FC<GoogleReviewsProps> = ({ selectedCity = 'kadapa' }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'AC' | 'Fridge' | 'Washing Machine'>('all');

  const cityReviews = getReviewsForCity(selectedCity);
  const filteredReviews =
    activeFilter === 'all'
      ? cityReviews
      : cityReviews.filter((r) => r.service.toLowerCase().includes(activeFilter.toLowerCase()));

  return (
    <section
      id="reviews"
      className="mesh-section-reviews relative overflow-hidden py-14 sm:py-20 border-b border-sky-100/80 scroll-mt-16"
    >
      <div className="pointer-events-none absolute -top-20 right-10 w-64 h-64 rounded-full bg-amber-300/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-10 w-64 h-64 rounded-full bg-emerald-300/18 blur-3xl" />
      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 relative z-10">
        {/* Header Row */}
        <div className="mb-8 text-left">
          <div className="max-w-2xl mb-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#15803D]">
              Verified Google Customer Feedback
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#111318] mt-1.5">
              Trusted by 50,000+ Households
            </h2>
            <p className="text-sm sm:text-base text-[#525866] mt-2">
              {TOTAL_GOOGLE_REVIEWS} verified Google reviews combined across our Kadapa HQ (
              {GMB_PROFILES.kadapa.reviewCount}) and Bangalore Branch (
              {GMB_PROFILES.bangalore.reviewCount}).
            </p>
          </div>

          {/* Side-by-Side Glossy Live Google Business Profile Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[GMB_PROFILES.kadapa, GMB_PROFILES.bangalore].map((hub) => {
              const isSelected = selectedCity === hub.city;
              const isKadapa = hub.city === 'kadapa';
              return (
                <div
                  key={hub.city}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-5 rounded-2xl border backdrop-blur-xl transition craft-surface-hover ${
                    isKadapa
                      ? 'bg-gradient-to-br from-white/95 via-amber-50/75 to-orange-50/60 border-amber-200/90 shadow-[inset_0_1px_0_#fff,0_14px_30px_-14px_rgba(245,158,11,0.3)]'
                      : 'bg-gradient-to-br from-white/95 via-sky-50/75 to-emerald-50/60 border-sky-200/90 shadow-[inset_0_1px_0_#fff,0_14px_30px_-14px_rgba(14,165,233,0.3)]'
                  } ${isSelected ? 'ring-2 ring-emerald-400/50' : ''}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wider ${
                          isKadapa ? 'text-amber-700' : 'text-sky-700'
                        }`}
                      >
                        {hub.label}
                      </span>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-[10px] font-bold text-white shadow-sm">
                          Selected Hub
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#475569] mb-2 truncate">{hub.subtitle}</div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl font-extrabold text-[#0F172A] font-mono-num leading-none">
                        {hub.rating.toFixed(1)}
                      </span>
                      <div>
                        <div className="flex text-amber-500 drop-shadow-2xs">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-500" />
                          ))}
                        </div>
                        <div className="text-xs font-bold text-[#334155] mt-0.5 font-mono-num">
                          {hub.reviewCount} Google Reviews
                        </div>
                      </div>
                    </div>
                  </div>

                  <a
                    href={hub.reviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition shrink-0 ${
                      isKadapa
                        ? 'gloss-btn-primary'
                        : 'gloss-btn-cool'
                    }`}
                  >
                    <span>Google Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {(
            [
              { id: 'all', label: 'All Reviews' },
              { id: 'AC', label: 'AC Service' },
              { id: 'Fridge', label: 'Refrigerator' },
              { id: 'Washing Machine', label: 'Washing Machine' }
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer border ${
                activeFilter === cat.id
                  ? 'gloss-btn-cool text-white border-transparent'
                  : 'bg-white/85 backdrop-blur-md text-[#475569] border-white shadow-sm hover:border-sky-300 hover:text-[#0F172A]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReviews.map((rev) => (
            <article
              key={rev.id}
              className="gloss-card rounded-2xl p-6 flex flex-col justify-between text-left craft-surface-hover"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex text-amber-500">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                </div>

                <p className="text-sm text-[#1E293B] leading-relaxed">"{rev.comment}"</p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-rose-500 flex items-center justify-center text-xs font-extrabold text-white shrink-0 shadow-[0_6px_14px_-4px_rgba(79,70,229,0.45)]">
                    {rev.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] truncate">{rev.name}</div>
                    <div className="text-xs text-[#525866] truncate">{rev.location}</div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#525866] px-2.5 py-1 bg-[#F5F5F7] rounded-md border border-[#E5E7EB] shrink-0">
                  {rev.service}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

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
      className="py-14 sm:py-20 bg-[#F5F5F7] border-b border-[#E5E7EB] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

          {/* Side-by-Side Live Google Business Profile Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[GMB_PROFILES.kadapa, GMB_PROFILES.bangalore].map((hub) => {
              const isSelected = selectedCity === hub.city;
              return (
                <div
                  key={hub.city}
                  className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border transition ${
                    isSelected
                      ? 'border-[#111318]/25 shadow-sm ring-1 ring-[#111318]/5'
                      : 'border-[#E5E7EB]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                        {hub.label}
                      </span>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                          Selected Hub
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#64748B] mb-2 truncate">{hub.subtitle}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-3xl font-extrabold text-[#111318] font-mono-num leading-none">
                        {hub.rating.toFixed(1)}
                      </span>
                      <div>
                        <div className="flex text-amber-500">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </div>
                        <div className="text-xs font-semibold text-[#525866] mt-0.5 font-mono-num">
                          {hub.reviewCount} Google Reviews
                        </div>
                      </div>
                    </div>
                  </div>

                  <a
                    href={hub.reviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#111318]/40 hover:bg-white text-xs font-semibold text-[#111318] transition shrink-0"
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
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer border ${
                activeFilter === cat.id
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#525866] border-[#E5E7EB] hover:text-[#0F172A]'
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
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col justify-between text-left craft-surface-hover"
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
                  <span className="w-8 h-8 rounded-full bg-[#F5F5F7] border border-[#E5E7EB] flex items-center justify-center text-xs font-bold text-[#0F172A] shrink-0">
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

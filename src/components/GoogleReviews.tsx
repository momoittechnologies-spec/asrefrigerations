import React, { useState } from 'react';
import { Star, ShieldCheck, ExternalLink } from 'lucide-react';
import { getReviewsForCity } from '../data/servicesData';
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
        {/* Header Row + Google Rating Card */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 text-left">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#15803D]">
              Verified Google Customer Feedback
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#111318] mt-1.5">
              Trusted by 50,000+ Households
            </h2>
            <p className="text-sm sm:text-base text-[#525866] mt-2">
              Real customer reviews from{' '}
              {selectedCity === 'bangalore'
                ? 'Kammanahalli, Kalyan Nagar, and North-East Bangalore'
                : 'Mariapuram, Chinna Chowk, Proddatur, and across Kadapa district'}
              .
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white px-4 py-3.5 rounded-2xl border border-[#E5E7EB] shrink-0 self-start lg:self-auto">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-extrabold text-[#111318] font-mono-num">4.9</span>
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                  ))}
                </div>
              </div>
              <div className="text-[11px] font-medium text-[#525866]">
                942+ Verified Google Reviews
              </div>
            </div>

            <a
              href="https://www.reviewsmart.online/r/as-refrigeration"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#E6E3DC] hover:border-[#111318]/40 text-xs font-semibold text-[#111318] transition"
            >
              <span>Google Profile</span>
              <ExternalLink className="w-3 h-3" />
            </a>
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

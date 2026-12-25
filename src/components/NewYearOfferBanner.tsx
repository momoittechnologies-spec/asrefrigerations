import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  ArrowRight,
  Phone,
  CheckCircle2,
  Maximize2,
  X,
  MapPin
} from 'lucide-react';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface NewYearOfferBannerProps {
  selectedCity: CityId;
  onClaimOffer: () => void;
}

export const NewYearOfferBanner: React.FC<NewYearOfferBannerProps> = ({
  selectedCity,
  onClaimOffer
}) => {
  const [posterZoomOpen, setPosterZoomOpen] = useState(false);
  const cityConfig = CITIES_DATA[selectedCity];

  useEffect(() => {
    if (!posterZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPosterZoomOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterZoomOpen]);

  return (
    <section
      id="new-year-offer"
      aria-label="New Year 2027 Special Offers"
      className="bg-[#FAF9F6] border-b border-[#E5E7EB] py-8 sm:py-11"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-[#E5E7EB] shadow-xs overflow-hidden p-4 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Poster Artwork (un-cropped full graphic) */}
            <div className="lg:col-span-6">
              <div className="relative group rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#0F172A] shadow-sm">
                <img
                  src="/new-year-2027-offer.jpg"
                  alt="AS Refrigeration Happy New Year 2027 Special Offers - Valid 1st January to 5th January 2027 in Kadapa & Bangalore"
                  className="w-full h-auto block cursor-pointer transition-transform duration-300 group-hover:scale-[1.01]"
                  onClick={() => setPosterZoomOpen(true)}
                  loading="lazy"
                />
                <button
                  type="button"
                  onClick={() => setPosterZoomOpen(true)}
                  aria-label="View full New Year 2027 offer poster"
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F172A]/85 hover:bg-[#0F172A] text-white text-[11px] font-semibold backdrop-blur-xs border border-white/15 cursor-pointer transition"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full View</span>
                </button>
              </div>
            </div>

            {/* Structured Offer Details & Booking CTA */}
            <div className="lg:col-span-6 space-y-4 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>New Year 2027 Special Offers</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#C81E1E] text-[11px] font-bold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Valid: 1st Jan – 5th Jan 2027</span>
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
                  Celebrate the New Year with Cool Comfort!
                </h2>
                <p className="text-sm text-[#525866] leading-relaxed">
                  Pre-book or schedule your doorstep appliance service between{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    1st January and 5th January 2027
                  </strong>{' '}
                  to unlock special festive discounts across{' '}
                  <strong className="font-semibold text-[#0F172A]">Kadapa &amp; Bangalore</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {[
                  'AC Service, Jet Wash & Repair',
                  'Refrigerator Service & Repair',
                  'All AC & Refrigeration Services',
                  'Special New Year Discounts'
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB]/80 text-xs font-semibold text-[#0F172A]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClaimOffer}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C81E1E] hover:bg-[#A91717] text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer craft-pill-press"
                >
                  <span>Book New Year 2027 Offer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={`tel:+${cityConfig.phoneRaw}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAECEF] border border-[#E5E7EB] text-[#0F172A] text-xs sm:text-sm font-bold transition"
                >
                  <Phone className="w-4 h-4 text-[#C81E1E]" />
                  <span>{cityConfig.phone}</span>
                </a>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" />
                <span>
                  Applicable at Kadapa Flagship HQ (+91 78158 51330) &amp; Bangalore Hub (+91 80732 32064)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {posterZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Year 2027 Special Offers Poster Preview"
          className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPosterZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl overflow-hidden bg-[#0F172A] border border-white/15 shadow-2xl flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#111318] border-b border-white/10">
              <span className="text-xs font-bold text-amber-300">
                New Year 2027 Special Offers · Poster Preview
              </span>
              <button
                type="button"
                onClick={() => setPosterZoomOpen(false)}
                aria-label="Close poster preview"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src="/new-year-2027-offer.jpg"
              alt="AS Refrigeration New Year 2027 Special Offers Poster"
              className="w-full h-auto max-h-[72vh] object-contain block bg-[#0F172A]"
            />
            <div className="p-3 sm:p-4 bg-[#111318] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-200 font-semibold">
                Valid 1st Jan – 5th Jan 2027 (Kadapa &amp; Bangalore)
              </div>
              <button
                type="button"
                onClick={() => {
                  setPosterZoomOpen(false);
                  onClaimOffer();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C81E1E] hover:bg-[#A91717] text-white text-xs font-bold cursor-pointer"
              >
                <span>Claim Offer &amp; Book</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

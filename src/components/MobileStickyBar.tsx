import React, { useState, useEffect } from 'react';
import {
  Home,
  Wrench,
  Phone,
  Calendar,
  X,
  MapPin,
  MessageSquare,
  ExternalLink
} from 'lucide-react';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface MobileStickyBarProps {
  lang: Language;
  selectedCity?: CityId;
  onSelectCity?: (city: CityId) => void;
  onOpenBooking: () => void;
  onOpenPortals?: () => void;
  onOpenQr?: () => void;
  onOpenCityModal?: () => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({
  selectedCity = 'kadapa',
  onOpenBooking,
  onOpenCityModal
}) => {
  const cityConfig = CITIES_DATA[selectedCity];
  const [activeTab, setActiveTab] = useState<'home' | 'services'>('home');
  const [supportSheetOpen, setSupportSheetOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const servEl = document.getElementById('services');
      if (servEl && window.scrollY + 200 >= servEl.offsetTop) {
        setActiveTab('services');
      } else {
        setActiveTab('home');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id?: string) => {
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <nav
        role="navigation"
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-2xl border-t border-white/90 shadow-[0_-8px_28px_rgba(37,99,235,0.12)] px-2 py-1.5 md:hidden select-none"
      >
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollTo()}
            className={`flex-1 flex flex-col items-center py-1 cursor-pointer ${
              activeTab === 'home' ? 'text-[#C81E1E]' : 'text-[#525866]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Home</span>
          </button>

          <button
            type="button"
            onClick={() => (onOpenCityModal ? onOpenCityModal() : scrollTo('location'))}
            className="flex-1 flex flex-col items-center py-1 text-[#111318] cursor-pointer"
          >
            <MapPin className="w-5 h-5 text-[#C81E1E]" />
            <span className="text-[10px] font-semibold mt-1 truncate max-w-[68px]">
              {cityConfig.name}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSupportSheetOpen(true)}
            className="flex-1 flex flex-col items-center py-1 text-[#525866] cursor-pointer"
          >
            <Phone className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Support</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('services')}
            className={`flex-1 flex flex-col items-center py-1 cursor-pointer ${
              activeTab === 'services' ? 'text-[#C81E1E]' : 'text-[#525866]'
            }`}
          >
            <Wrench className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Rates</span>
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="flex-1 flex flex-col items-center py-0.5 cursor-pointer"
          >
            <span className="w-9 h-7 rounded-lg bg-[#C81E1E] text-white flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-bold text-[#C81E1E] mt-1">Book</span>
          </button>
        </div>
      </nav>

      {/* Support Sheet */}
      {supportSheetOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center md:hidden">
          <div className="absolute inset-0" onClick={() => setSupportSheetOpen(false)} />
          <div className="relative w-full bg-white rounded-t-2xl p-5 pb-8 space-y-3 z-10 animate-slideUp text-left border-t border-[#E6E3DC]">
            <div className="flex items-center justify-between pb-2 border-b border-[#F0EDE6]">
              <div>
                <div className="text-sm font-extrabold text-[#111318]">
                  {cityConfig.name} Dispatch Support
                </div>
                <div className="text-[11px] text-[#525866]">{cityConfig.leaderName} &amp; Team</div>
              </div>
              <button
                type="button"
                onClick={() => setSupportSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F3F1EB] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <a
              href={`tel:+${cityConfig.phoneRaw}`}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#111318] text-white"
            >
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-red-400" />
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Direct Call</div>
                  <div className="text-sm font-bold font-mono-num">{cityConfig.phone}</div>
                </div>
              </div>
              <span className="text-xs font-semibold text-red-300">Call</span>
            </a>

            <a
              href={`https://wa.me/${cityConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E6E3DC] text-[#111318]"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-[#15803D]" />
                <span className="text-sm font-bold">WhatsApp Dispatch</span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#525866]" />
            </a>
          </div>
        </div>
      )}
    </>
  );
};

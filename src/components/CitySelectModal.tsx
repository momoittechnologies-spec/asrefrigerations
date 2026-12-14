import React, { useState } from 'react';
import {
  MapPin,
  Check,
  Navigation,
  Phone,
  Building2,
  X,
  ChevronRight,
  ShieldCheck,
  Zap,
  Smartphone
} from 'lucide-react';
import { CityId } from '../data/citiesData';
import { resolveReverseGeocodedLocation } from '../services/geoLocation';

interface CitySelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity: CityId;
  onSelectCity: (city: CityId) => void;
}

export const CitySelectModal: React.FC<CitySelectModalProps> = ({
  isOpen,
  onClose,
  selectedCity,
  onSelectCity
}) => {
  const [detecting, setDetecting] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelect = (city: CityId) => {
    onSelectCity(city);
    onClose();
  };

  const handleGpsDetect = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setDetecting(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const geo = await resolveReverseGeocodedLocation(
            position.coords.latitude,
            position.coords.longitude
          );
          setDetecting(false);
          handleSelect(geo.city);
        } catch {
          setDetecting(false);
          setGpsError('Could not detect city. Please select your hub below.');
        }
      },
      () => {
        setDetecting(false);
        setGpsError('Location permission denied. Please select your city manually below.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-[#E5E7EB] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-[#E5E7EB] text-[#525866] hover:text-[#0F172A] transition flex items-center justify-center cursor-pointer z-10"
          aria-label="Close city selector"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="p-6 sm:p-7 pb-4 text-left border-b border-[#E5E7EB]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E7EB] text-[#C81E1E] text-[11px] font-bold uppercase tracking-wider mb-2.5">
            <MapPin className="w-3 h-3" />
            <span>Select Service Location</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-[-0.025em]">
            Where do you need service?
          </h2>
          <p className="text-[#525866] text-xs sm:text-sm mt-1">
            Switch between Kadapa HQ and Bangalore Branch for accurate local rates and 60-minute technician dispatch.
          </p>

          {/* GPS Auto-Detect Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGpsDetect}
              disabled={detecting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 craft-pill-press"
            >
              <Navigation className={`w-3.5 h-3.5 text-emerald-400 ${detecting ? 'animate-spin' : ''}`} />
              <span>{detecting ? 'Detecting GPS Location...' : 'Auto-Detect My City via GPS'}</span>
            </button>

            {gpsError && (
              <p className="text-[11px] text-[#C81E1E] font-medium">{gpsError}</p>
            )}
          </div>
        </div>

        {/* City Selection Cards */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-3 bg-[#F5F5F7]">
          {/* Kadapa HQ */}
          <button
            type="button"
            onClick={() => handleSelect('kadapa')}
            className={`w-full group p-4 sm:p-5 rounded-2xl border transition text-left cursor-pointer ${
              selectedCity === 'kadapa'
                ? 'bg-white border-[#0F172A] ring-1 ring-[#0F172A]/15 shadow-sm'
                : 'bg-white border-[#E5E7EB] hover:border-[#0F172A]/35'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition ${
                    selectedCity === 'kadapa'
                      ? 'bg-[#C81E1E] text-white'
                      : 'bg-[#F5F5F7] text-[#0F172A] border border-[#E5E7EB]'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">Kadapa</h3>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-[#C81E1E] border border-red-200 uppercase">
                      Flagship HQ
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Entire Kadapa District Coverage · 25+ Towns</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1 line-clamp-2">
                    Mariapuram, Chinna Chowk, Akkayapalli, NGO Colony, Proddatur, Pulivendula, Badvel, Rayachoty &amp; all mandals.
                  </p>
                  <div className="mt-2 text-[11px] text-[#0F172A] flex items-center gap-1.5 font-semibold font-mono-num">
                    <Phone className="w-3 h-3 text-[#C81E1E]" />
                    <span>+91 78158 51330 · Visiting Fee ₹350</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 mt-1">
                {selectedCity === 'kadapa' ? (
                  <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#F5F5F7] border border-[#E5E7EB] text-[#64748B] group-hover:bg-[#0F172A] group-hover:text-white flex items-center justify-center transition">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          </button>

          {/* Bangalore Branch Hub */}
          <button
            type="button"
            onClick={() => handleSelect('bangalore')}
            className={`w-full group p-4 sm:p-5 rounded-2xl border transition text-left cursor-pointer ${
              selectedCity === 'bangalore'
                ? 'bg-white border-[#0F172A] ring-1 ring-[#0F172A]/15 shadow-sm'
                : 'bg-white border-[#E5E7EB] hover:border-[#0F172A]/35'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition ${
                    selectedCity === 'bangalore'
                      ? 'bg-[#C81E1E] text-white'
                      : 'bg-[#F5F5F7] text-[#0F172A] border border-[#E5E7EB]'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">Bangalore</h3>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                      Branch Hub
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span>Kammanahalli &amp; North-East Bangalore · 60-Min Dispatch</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1 line-clamp-2">
                    Kammanahalli, Kalyan Nagar, Banaswadi, HRBR Layout, Hennur, HBR, Ramamurthy Nagar &amp; surrounding.
                  </p>
                  <div className="mt-2 text-[11px] text-[#0F172A] flex items-center gap-1.5 font-semibold font-mono-num">
                    <Phone className="w-3 h-3 text-[#C81E1E]" />
                    <span>+91 80732 32064 · Visiting Fee ₹299</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 mt-1">
                {selectedCity === 'bangalore' ? (
                  <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#F5F5F7] border border-[#E5E7EB] text-[#64748B] group-hover:bg-[#0F172A] group-hover:text-white flex items-center justify-center transition">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Clean Footer App Strip */}
        <div className="p-4 sm:px-6 bg-white border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] text-[#0F172A] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <span>AS Refrigerations Android App</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                  ₹100 OFF
                </span>
              </div>
              <p className="text-[11px] text-[#525866]">
                1-tap slot booking &amp; live technician arrival GPS tracking
              </p>
            </div>
          </div>
          <a
            href="https://play.google.com/store/apps/details?id=com.asrefrigerations.customer"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-xs shrink-0 transition"
          >
            <span>Get on Google Play</span>
          </a>
        </div>
      </div>
    </div>
  );
};

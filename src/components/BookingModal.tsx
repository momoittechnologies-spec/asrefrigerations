import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  Phone, 
  User, 
  ArrowRight, 
  MessageSquare, 
  Wrench, 
  Zap, 
  Navigation,
  Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SERVICES_DATA, ServiceItem, getServicesForCity } from '../data/servicesData';
import { Language } from '../data/translations';
import { CityId, CITIES_DATA } from '../data/citiesData';
import { bookingStore, CustomerUser } from '../services/bookingStore';
import {
  ActiveGeoLocation,
  SchedulePreset,
  ScheduleSelection,
  formatFriendlyDate,
  getDateIsoOffset,
  resolveReverseGeocodedLocation
} from '../services/geoLocation';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  selectedCity?: CityId;
  onSelectCity?: (city: CityId) => void;
  activeLocation?: ActiveGeoLocation | null;
  onLocationResolved?: (loc: ActiveGeoLocation) => void;
  preSelectedService?: ServiceItem | null;
  preSelectedQuantity?: number;
  preSelectedPrice?: number;
  preFilledContact?: {
    name?: string;
    phone?: string;
    area?: string;
    notes?: string;
  } | null;
  preFilledSchedule?: ScheduleSelection | null;
  onOpenPortals?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  selectedCity = 'kadapa',
  onSelectCity,
  activeLocation,
  onLocationResolved,
  preSelectedService,
  preSelectedQuantity = 1,
  preSelectedPrice,
  preFilledContact,
  preFilledSchedule,
  onOpenPortals
}) => {
  const [modalCity, setModalCity] = useState<CityId>(selectedCity);
  const cityConfig = CITIES_DATA[modalCity];
  const [locationErrorGuide, setLocationErrorGuide] = useState<boolean>(false);

  // Flexible Booking Scheduling
  const [schedulePreset, setSchedulePreset] = useState<SchedulePreset>('express');
  const isExpressMode = schedulePreset === 'express';

  const [selectedService, setSelectedService] = useState<ServiceItem>(
    preSelectedService || (selectedCity === 'bangalore' ? getServicesForCity('bangalore')[0] : SERVICES_DATA[1])
  );
  const [quantity, setQuantity] = useState<number>(preSelectedQuantity);
  const [slot, setSlot] = useState<string>('Morning (9:00 AM - 12:00 PM)');
  const [date, setDate] = useState<string>(() => getDateIsoOffset(0));
  const [area, setArea] = useState<string>(cityConfig.localities[0]);
  const [streetAddress, setStreetAddress] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerSession, setCustomerSession] = useState<CustomerUser | null>(null);
  const [notes, setNotes] = useState<string>('');
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState<boolean>(false);
  const [gpsStatusText, setGpsStatusText] = useState<string | null>(null);
  const gpsLocalityLockedRef = useRef<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [bookingId, setBookingId] = useState<string>('');
  const [bookingWaUrl, setBookingWaUrl] = useState<string>('');
  const [couponCode, setCouponCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  const [couponMessage, setCouponMessage] = useState<string>('');

  useEffect(() => {
    if (selectedCity) {
      setModalCity(selectedCity);
    }
  }, [selectedCity]);

  useEffect(() => {
    if (isOpen && preFilledContact) {
      if (preFilledContact.name) setCustomerName(preFilledContact.name);
      if (preFilledContact.phone) setCustomerPhone(preFilledContact.phone);
      if (preFilledContact.area) {
        gpsLocalityLockedRef.current = true;
        setArea(preFilledContact.area);
      }
      if (preFilledContact.notes) setNotes(preFilledContact.notes);
    }
  }, [isOpen, preFilledContact]);

  useEffect(() => {
    if (isOpen && preFilledSchedule) {
      setSchedulePreset(preFilledSchedule.preset);
      if (preFilledSchedule.date && preFilledSchedule.date !== 'Today') {
        setDate(preFilledSchedule.date);
      } else {
        setDate(getDateIsoOffset(0));
      }
      if (preFilledSchedule.preset !== 'express' && preFilledSchedule.timeSlot) {
        setSlot(preFilledSchedule.timeSlot);
      }
    }
  }, [isOpen, preFilledSchedule]);

  useEffect(() => {
    if (
      isOpen &&
      !gpsLocalityLockedRef.current &&
      activeLocation &&
      activeLocation.source === 'gps' &&
      typeof activeLocation.latitude === 'number' &&
      typeof activeLocation.longitude === 'number'
    ) {
      setModalCity(activeLocation.city);
      setArea(activeLocation.locality);
      if (activeLocation.streetAddress) {
        setStreetAddress(activeLocation.streetAddress);
      }
      setGpsCoords({ lat: activeLocation.latitude, lng: activeLocation.longitude });
      setLocationErrorGuide(false);
      setGpsStatusText(
        `${activeLocation.displayLabel}, ${CITIES_DATA[activeLocation.city].name}`
      );
    }
  }, [isOpen, activeLocation]);

  const autoGpsTriedRef = useRef<boolean>(false);
  useEffect(() => {
    if (!isOpen) {
      autoGpsTriedRef.current = false;
      return;
    }
    if (!autoGpsTriedRef.current && !gpsCoords && !locating) {
      const hasLivePropGps =
        activeLocation?.source === 'gps' &&
        typeof activeLocation.latitude === 'number' &&
        typeof activeLocation.longitude === 'number';
      if (!hasLivePropGps) {
        autoGpsTriedRef.current = true;
        handleDetectLocation();
      }
    }
  }, [isOpen, gpsCoords, locating, activeLocation]);

  useEffect(() => {
    if (!gpsLocalityLockedRef.current) {
      setArea(CITIES_DATA[modalCity].localities[0]);
    }
    const cityServices = getServicesForCity(modalCity);
    setSelectedService((current) => {
      const match = cityServices.find((s) => s.id === current.id);
      return match || cityServices[0];
    });
  }, [modalCity]);

  // Sync logged-in customer session or auto-restore last booking contact
  useEffect(() => {
    if (isOpen) {
      const session = bookingStore.getCustomerSession();
      setCustomerSession(session);
      if (session) {
        setCustomerName(session.name);
        setCustomerPhone(session.mobile);
      } else {
        // Fallback to last local booking contact if guest
        try {
          const saved = localStorage.getItem('as_last_booking_contact');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.name && !customerName) setCustomerName(parsed.name);
            if (parsed.phone && !customerPhone) setCustomerPhone(parsed.phone);
            if (parsed.street && !streetAddress) setStreetAddress(parsed.street);
            if (
              !gpsLocalityLockedRef.current &&
              parsed.area &&
              CITIES_DATA[modalCity].localities.includes(parsed.area)
            ) {
              setArea(parsed.area);
            }
          }
        } catch {}
      }
    }
  }, [isOpen, modalCity]);

  useEffect(() => {
    if (preSelectedService) {
      const cityServices = getServicesForCity(modalCity);
      const match = cityServices.find((s) => s.id === preSelectedService.id);
      setSelectedService(match || preSelectedService);
    }
    if (preSelectedQuantity) {
      setQuantity(preSelectedQuantity);
    }
  }, [preSelectedService, preSelectedQuantity]);

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'INSTA100') {
      setDiscount(100);
      setCouponMessage('🎉 ₹100 Instagram Follower Discount Applied!');
    } else {
      setDiscount(0);
      setCouponMessage('❌ Invalid Code. Follow @asrefrigerations.kadapa & use INSTA100');
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationErrorGuide(true);
      setGpsStatusText('Device GPS is not supported by this browser. Please open in Chrome/Safari with Location ON.');
      return;
    }
    setLocating(true);
    setLocationErrorGuide(false);
    setGpsStatusText('Capturing high-accuracy device GPS...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGpsCoords({ lat, lng });
        setGpsStatusText(`GPS locked (${lat.toFixed(4)}, ${lng.toFixed(4)}). Detecting exact area...`);

        const geo = await resolveReverseGeocodedLocation(lat, lng);
        gpsLocalityLockedRef.current = true;
        if (geo.city !== modalCity) {
          setModalCity(geo.city);
          if (onSelectCity) onSelectCity(geo.city);
        }
        setArea(geo.locality);
        setStreetAddress(geo.streetAddress || `${geo.displayLabel}, ${CITIES_DATA[geo.city].name}`);
        if (onLocationResolved) {
          onLocationResolved({
            ...geo,
            latitude: lat,
            longitude: lng,
            source: 'gps'
          });
        }

        setLocating(false);
        setLocationErrorGuide(false);
        setGpsStatusText(
          `${geo.displayLabel}, ${CITIES_DATA[geo.city].name}`
        );
      },
      () => {
        setLocating(false);
        setGpsCoords(null);
        setLocationErrorGuide(true);
        setGpsStatusText('Device location is OFF or permission denied. Turn ON GPS and tap Detect GPS.');
      },
      { timeout: 12000, enableHighAccuracy: true, maximumAge: 0 }
    );
  };

  if (!isOpen) return null;

  const isFluctuatingPrice = selectedService.price <= 0;
  const rawTotal = isFluctuatingPrice ? 0 : (preSelectedPrice || selectedService.price * quantity);
  const minVisitingFee = cityConfig.diagnosticFee;
  const calculatedTotal = isFluctuatingPrice ? 0 : Math.max(minVisitingFee, rawTotal - discount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gpsCoords) {
      setLocationErrorGuide(true);
      setGpsStatusText('Live device GPS is required to book. Please turn ON Location and allow access.');
      handleDetectLocation();
      return;
    }
    if (!customerPhone.trim()) {
      alert('Please enter your WhatsApp phone number.');
      return;
    }

    setIsSubmitting(true);
    const effectiveDate = isExpressMode ? 'Today' : (date || 'Today');
    const effectiveSlot = isExpressMode ? 'Immediate Urgent Visit (Within 60 Mins)' : slot;
    const mapsLink = `https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`;
    const trimmedNote = notes.trim();
    const resolvedAddress = streetAddress.trim() || `${area}, ${cityConfig.name}`;
    const fullAddressPayload = trimmedNote
      ? `${resolvedAddress} (${trimmedNote})`
      : `${resolvedAddress}, ${cityConfig.name}`;

    // Save contact locally for 1-tap future auto-fills
    try {
      localStorage.setItem('as_last_booking_contact', JSON.stringify({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        street: streetAddress.trim(),
        area
      }));
    } catch {}

    // If guest booking, automatically register customer account so they never need to re-enter details
    if (!customerSession && customerPhone.trim()) {
      try {
        const newUser = bookingStore.registerCustomer(
          customerPhone.trim(),
          customerName.trim() || 'Valued Customer',
          '1234',
          modalCity
        );
        setCustomerSession(newUser);
      } catch {}
    }

    try {
      // Save to centralized Booking Store with Sameer-First Priority Dispatch & Firestore Sync
      const savedBooking = await bookingStore.createBooking({
        customerName: customerName.trim() || 'Customer',
        customerMobile: customerPhone.trim(),
        serviceTitle: selectedService.name,
        applianceType: selectedService.category.toUpperCase(),
        city: modalCity,
        locality: area || cityConfig.localities[0],
        fullAddress: fullAddressPayload,
        latitude: gpsCoords.lat,
        longitude: gpsCoords.lng,
        date: effectiveDate,
        timeSlot: effectiveSlot,
        estimatedPrice: calculatedTotal,
        notes: trimmedNote
      });

      const generatedId = savedBooking.id;
      setBookingId(generatedId);

      // Format WhatsApp notification directly to Shaik Sameer / Branch
      const msg = `*🚨 NEW DOORSTEP BOOKING - AS REFRIGERATIONS*\n` +
        `Booking ID: ${generatedId}\n` +
        `Mode: ${isExpressMode ? "⚡ 60-MIN EXPRESS ARRIVAL" : "📅 Scheduled Visit"}\n` +
        `City / Branch: ${cityConfig.name} (${cityConfig.workshopName})\n` +
        `Customer: ${customerName || 'Customer'}\n` +
        `Phone: ${customerPhone}\n` +
        `Service: ${selectedService.name} (Qty: ${quantity})\n` +
        (isFluctuatingPrice ? `Estimated Amount: Quote on Inspection (Price fluctuates by model/capacity)\n` : `Estimated Amount: Rs. ${calculatedTotal} (Pay After Service via UPI)\n`) +
        `Doorstep Visiting / Diagnostic Fee: Rs. ${cityConfig.diagnosticFee} (100% Waived upon repair approval)\n` +
        `Date & Slot: ${effectiveDate} [${effectiveSlot}]\n` +
        `Locality: ${area}\n` +
        `Full Address: ${streetAddress || cityConfig.name}\n` +
        (mapsLink ? `Google Maps GPS: ${mapsLink}\n` : '') +
        `Notes: ${notes || 'None'}\n\n` +
        `Please dispatch technician.`;

      const waUrl = `https://wa.me/${cityConfig.phoneRaw}?text=${encodeURIComponent(msg)}`;
      setBookingWaUrl(waUrl);
      setIsSubmitting(false);
      setBookingSuccess(true);

      // Fire celebratory confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}

      // Open WhatsApp in new window/tab safely without abruptly unmounting current page
      try {
        window.open(waUrl, '_blank');
      } catch {}
    } catch (err) {
      console.error('Booking submission error:', err);
      setIsSubmitting(false);
      alert('Network issue while securing booking. Please try again or call technician directly.');
    }
  };

  const handleResetAndClose = () => {
    setBookingSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="ios-sheet sm:bg-white rounded-t-[34px] sm:rounded-[32px] max-w-xl w-full p-5 sm:p-8 text-left shadow-2xl relative border-t sm:border border-slate-200/90 mt-auto sm:my-8 max-h-[92vh] overflow-y-auto">
        {/* Mobile Sheet Drag Handle */}
        <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto -mt-1 mb-3 sm:hidden" />
        
        <button
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 text-slate-400 hover:text-slate-800 font-black text-xl cursor-pointer w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center ios-tap"
        >
          ✕
        </button>

        {!bookingSuccess ? (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Book Doorstep Service • {cityConfig.name}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {cityConfig.workshopName} • {cityConfig.expressDispatchTime}
                </p>
              </div>
            </div>

            {/* City Switcher Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl mb-3">
              <button
                type="button"
                onClick={() => {
                  gpsLocalityLockedRef.current = false;
                  setModalCity('kadapa');
                  if (onSelectCity) onSelectCity('kadapa');
                }}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalCity === 'kadapa' ? 'bg-red-600 text-white shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Kadapa (HQ)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gpsLocalityLockedRef.current = false;
                  setModalCity('bangalore');
                  if (onSelectCity) onSelectCity('bangalore');
                }}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalCity === 'bangalore' ? 'bg-red-600 text-white shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Bangalore (Branch)</span>
              </button>
            </div>

            {/* App Exclusive Loyalty Bridge Pill */}
            <div className="mb-3.5 p-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border border-emerald-500/30 flex items-center justify-between gap-2 shadow-xs text-left">
              <div className="flex items-center gap-2">
                <span className="text-base shrink-0">📱</span>
                <div>
                  <div className="text-white text-xs font-black flex items-center gap-1.5">
                    <span>AS Customer Mobile App</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-emerald-500 text-slate-950 uppercase">₹100 OFF</span>
                  </div>
                  <p className="text-[10px] text-slate-300">Live GPS technician radar & 1-tap reorders</p>
                </div>
              </div>
              <a
                href="https://play.google.com/store/apps/details?id=com.asrefrigerations.customer"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] shrink-0 transition flex items-center gap-1 shadow-xs"
              >
                <span>Google Play</span>
              </a>
            </div>

            {/* Flexible Schedule Selector: 60-Min Express, Today, Tomorrow, Next Week, or Any Date */}
            <div className="mb-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>Preferred Service Timing</span>
                <span className="text-slate-900 normal-case font-semibold">
                  {isExpressMode ? 'Urgent 60-Min Dispatch' : `${formatFriendlyDate(date)} · ${slot.split(' (')[0]}`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    { id: 'express', label: '⚡ 60 Mins' },
                    { id: 'today', label: 'Today' },
                    { id: 'tomorrow', label: 'Tomorrow' },
                    { id: 'next_week', label: 'Next Week' },
                    { id: 'custom', label: 'Particular Date' }
                  ] as const
                ).map((tab) => {
                  const active = schedulePreset === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSchedulePreset(tab.id);
                        if (tab.id === 'today') setDate(getDateIsoOffset(0));
                        if (tab.id === 'tomorrow') setDate(getDateIsoOffset(1));
                        if (tab.id === 'next_week') setDate(getDateIsoOffset(7));
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer border ${
                        active
                          ? tab.id === 'express'
                            ? 'bg-red-600 text-white border-red-600 shadow-xs'
                            : 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Doorstep Visiting Fee Education Banner */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 flex items-start gap-2.5 text-xs text-left shadow-xs">
                <span className="text-base shrink-0 mt-0.5">🏷️</span>
                <div>
                  <div className="font-black text-amber-950">
                    Doorstep Visiting & Diagnostic Fee: <span className="text-red-700">₹{cityConfig.diagnosticFee}</span> ({cityConfig.name})
                  </div>
                  <div className="text-[11px] text-amber-800 leading-snug mt-0.5">
                    100% Waived & Deducted from your repair bill upon approval. Zero hidden charges!
                  </div>
                </div>
              </div>

              {/* Service & Estimated Price Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-50 to-red-50/30 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Selected Service</div>
                    <div className="text-sm font-black text-slate-900">{selectedService.name}</div>
                    <div className="text-xs text-slate-500">{selectedService.duration} • 30-Day Workmanship Guarantee</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-black uppercase text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full inline-block">Estimated Price</div>
                    <div className="text-xl font-black text-red-600 mt-0.5">{isFluctuatingPrice ? "Quote on Inspection" : `₹${calculatedTotal}`}</div>
                  </div>
                </div>

                {isExpressMode && (
                  <div className="text-[11px] text-red-700 bg-red-100/60 p-2 rounded-xl flex items-center gap-1.5 font-bold">
                    <span className="flex h-2 w-2 rounded-full bg-red-600 animate-ping"></span>
                    <span>Express Priority: {cityConfig.leaderName} & Team arriving today within 60 mins.</span>
                  </div>
                )}
              </div>

              {/* Date & Slot (Displayed for Today, Tomorrow, Next Week, or Particular Date) */}
              {!isExpressMode && (
                <div className="space-y-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 animate-fadeIn">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-red-600" />
                        Service Date ({formatFriendlyDate(date)})
                      </label>
                      <input
                        type="date"
                        required
                        min={getDateIsoOffset(0)}
                        value={date}
                        onChange={(e) => {
                          setSchedulePreset('custom');
                          setDate(e.target.value);
                        }}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:border-red-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        Preferred Time Window
                      </label>
                      <select
                        value={slot}
                        onChange={(e) => setSlot(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:border-red-500 font-semibold"
                      >
                        <option value="Morning (9:00 AM - 12:00 PM)">Morning (9:00 AM - 12:00 PM)</option>
                        <option value="Afternoon (12:00 PM - 3:00 PM)">Afternoon (12:00 PM - 3:00 PM)</option>
                        <option value="Evening (3:00 PM - 7:00 PM)">Evening (3:00 PM - 7:00 PM)</option>
                        <option value="Evening Late (7:00 PM - 9:00 PM)">Evening Late (7:00 PM - 9:00 PM)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Customer Contact - Direct Customer Account Binding Strictly */}
              {customerSession ? (
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-3.5 shadow-sm text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white font-black text-sm flex items-center justify-center shadow-md shadow-red-950/40 border border-red-400/30 shrink-0">
                      {customerSession.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-white truncate">
                          {customerSession.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Verified Direct Customer
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-medium mt-0.5 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-red-400 shrink-0" />
                        <span>WhatsApp:</span>
                        <strong className="text-white font-mono">+91 {customerSession.mobile}</strong>
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">⚡ Logged-in profile bound to doorstep dispatch</span>
                    <span className="text-emerald-400 font-bold shrink-0 ml-2">Personal Booking Only ✓</span>
                  </div>
                </div>
              ) : (
                /* Guest Booking Fields - Strictly Personal */
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-red-600" />
                        Your WhatsApp Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 98765 43210"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 font-black text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        Your Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Shaik Mehraj"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 bg-white"
                      />
                    </div>
                  </div>
                  {!customerSession && (
                    <p className="text-[10px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Your account will be auto-saved for future personal bookings.
                    </p>
                  )}
                </div>
              )}

              {/* Direct Booking Only Policy Notice */}
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-left text-[11px] text-slate-600 flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-slate-800">Direct Customer Booking Policy:</strong> Bookings must be made strictly for your own residence or premises. If you need service on behalf of someone else, please{' '}
                  <a href={`tel:${cityConfig.phone}`} className="text-red-600 font-bold hover:underline">
                    call our technician directly at {cityConfig.phone}
                  </a>{' '}
                  to discuss arrangements.
                </div>
              </div>

              {/* Mandatory Live Device GPS Location Card (Zero Manual Address Required) */}
              <div
                className={`p-4 rounded-2xl border-2 transition-all space-y-2.5 ${
                  gpsCoords
                    ? 'bg-emerald-50 border-emerald-400'
                    : locating
                      ? 'bg-blue-50 border-blue-300'
                      : 'bg-amber-50 border-amber-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        gpsCoords
                          ? 'bg-emerald-600 text-white'
                          : locating
                            ? 'bg-blue-600 text-white'
                            : 'bg-amber-500 text-white'
                      }`}
                    >
                      <Navigation className={`w-5 h-5 ${locating ? 'animate-spin' : ''}`} />
                    </div>
                    <div className="min-w-0">
                      <h5
                        className={`text-xs sm:text-sm font-black ${
                          gpsCoords
                            ? 'text-emerald-950'
                            : locating
                              ? 'text-blue-950'
                              : 'text-amber-950'
                        }`}
                      >
                        {gpsCoords
                          ? '✓ Live GPS Location Verified'
                          : locating
                            ? 'Detecting Your Device GPS...'
                            : 'Device Location (GPS) Required to Book'}
                      </h5>
                      <p
                        className={`text-[11px] leading-snug mt-0.5 ${
                          gpsCoords
                            ? 'text-emerald-800 font-semibold'
                            : locating
                              ? 'text-blue-700'
                              : 'text-amber-900 font-medium'
                        }`}
                      >
                        {gpsCoords
                          ? `${gpsStatusText || `${area}, ${cityConfig.name}`}${streetAddress && !streetAddress.includes(area) ? ` · ${streetAddress}` : ''}`
                          : gpsStatusText || 'Please turn ON device Location / GPS and allow browser access.'}
                      </p>
                      {gpsCoords && (
                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px]">
                          <span className="font-mono font-bold text-emerald-900 bg-white/80 border border-emerald-200 px-2 py-0.5 rounded-md">
                            {gpsCoords.lat.toFixed(5)}, {gpsCoords.lng.toFixed(5)}
                          </span>
                          <a
                            href={`https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-blue-700 hover:underline"
                          >
                            View Pin ↗
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleDetectLocation}
                    className={`px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wide shrink-0 cursor-pointer transition disabled:opacity-60 ${
                      gpsCoords
                        ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                    }`}
                  >
                    {locating ? 'Locating…' : gpsCoords ? 'Refresh' : 'Enable GPS'}
                  </button>
                </div>

                {!gpsCoords && !locating && locationErrorGuide && (
                  <div className="pt-2.5 border-t border-amber-200/80 text-[11px] text-amber-900 space-y-1">
                    <div className="font-black text-amber-950">How to turn ON location:</div>
                    <ol className="list-decimal list-inside space-y-0.5 font-medium">
                      <li>Turn ON <strong>Location / GPS</strong> in your phone Quick Settings.</li>
                      <li>Tap <strong>Allow</strong> when your browser asks for location permission.</li>
                      <li>Tap <strong>Enable GPS</strong> above — no manual address typing needed!</li>
                    </ol>
                  </div>
                )}
              </div>

              {/* Optional Location Note / Landmark (Only Manual Field — Completely Optional) */}
              <div>
                <label
                  htmlFor="booking-modal-notes"
                  className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between"
                >
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                    Location Note / Landmark
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Optional</span>
                </label>
                <textarea
                  id="booking-modal-notes"
                  rows={2}
                  placeholder="Optional: Flat/floor no., gate colour, or nearby landmark to help our technician reach you faster"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 bg-white resize-none"
                />
              </div>

              {/* Promo / Offer Code (INSTA100) */}
              {!isFluctuatingPrice && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Have offer code? Enter INSTA100 (₹100 Off)"
                      className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:border-red-500 uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer shrink-0"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMessage && (
                    <p
                      className={`text-[11px] font-semibold ${
                        discount > 0 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {couponMessage}
                    </p>
                  )}
                </div>
              )}

              {/* Submit CTA Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || locating}
                  className={`w-full py-3.5 px-6 rounded-2xl text-white font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-60 ${
                    gpsCoords
                      ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-red-600/30'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-600/30'
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Securing Central Command Dispatch...</span>
                    </span>
                  ) : locating ? (
                    <span className="flex items-center gap-2">
                      <Navigation className="w-4 h-4 animate-spin" />
                      <span>Detecting Live Device GPS...</span>
                    </span>
                  ) : !gpsCoords ? (
                    <>
                      <Navigation className="w-4 h-4" />
                      <span>Enable Device GPS to Book Service</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-amber-300" />
                      <span>
                        {isExpressMode
                          ? 'Confirm 60-Min Doorstep Dispatch'
                          : `Confirm ${formatFriendlyDate(date)} Slot Booking`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                
                <p className="text-[11px] text-center text-slate-500 mt-2">
                  🔒 Zero advance payment. Pay technician on completion via UPI QR.
                </p>
              </div>

            </form>
          </div>
        ) : (
          /* Booking Success Card */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <div className="text-xs font-black uppercase text-emerald-600 tracking-wider">Booking Confirmed!</div>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">Technician Dispatched</h3>
              <p className="text-xs text-slate-500 mt-1">
                Booking ID: <strong className="text-slate-900">{bookingId}</strong>
              </p>
            </div>

            {/* Live Order Tracking CTA Button */}
            {onOpenPortals && (
              <button
                type="button"
                onClick={() => {
                  handleResetAndClose();
                  onOpenPortals();
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition active:scale-95 text-center cursor-pointer"
              >
                <span>🔍 Track Live Booking Status (#{bookingId})</span>
              </button>
            )}

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-bold text-slate-900">{selectedService.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Total:</span>
                <span className="font-bold text-red-600">{isFluctuatingPrice ? "Quote on Inspection" : `₹${calculatedTotal}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dispatched To:</span>
                <span className="font-bold text-slate-900">{area}, {cityConfig.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Master Lead:</span>
                <span className="font-bold text-emerald-600">{modalCity === 'bangalore' ? 'Syed & Team' : 'Shaik Sameer & Team'}</span>
              </div>
            </div>

            {/* Direct WhatsApp Notification Card to Shaik Sameer */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/90 border-2 border-emerald-500 text-left space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📲</span>
                  <div>
                    <div className="font-black text-sm text-emerald-950">
                      {modalCity === 'kadapa' ? 'Confirm Dispatch with Shaik Sameer' : 'Confirm Dispatch with Bangalore Hub'}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      WhatsApp Hotline: {cityConfig.phone}
                    </div>
                  </div>
                </div>
                <span className="bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black animate-pulse">
                  60-Min Arrival
                </span>
              </div>

              <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                {modalCity === 'kadapa'
                  ? "Tap the button below to deliver your complete booking details directly to Master Sameer's WhatsApp. This guarantees instant technician dispatch to your doorstep!"
                  : "Tap the button below to deliver your complete booking details directly to Bangalore Branch WhatsApp. This guarantees instant technician dispatch to your doorstep!"}
              </p>

              <a
                href={bookingWaUrl || `https://wa.me/${cityConfig.phoneRaw}?text=${encodeURIComponent(`Hi AS Refrigeration ${cityConfig.name}, I have booked service ${bookingId} for ${area}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition active:scale-95 text-center cursor-pointer"
              >
                <MessageSquare className="w-5 h-5" />
                <span>{modalCity === 'kadapa' ? 'Send Booking to Sameer on WhatsApp Now' : 'Send Booking to Syed on WhatsApp Now'}</span>
              </a>
            </div>

            {/* Post-Booking App Install Bridge Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/40 text-left text-white shadow-xl space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xl shrink-0">
                    📍
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">Live Arrival Radar</div>
                    <h4 className="text-sm font-black text-white">
                      {modalCity === 'kadapa' ? 'Track Shaik Sameer in Real-Time' : 'Track Assigned Technician in Real-Time'}
                    </h4>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Free Native App
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Download the official <strong>AS Refrigerations Android App</strong> to track your technician's live route on Google Maps, receive digital bills, and check warranty status.
              </p>

              <a
                href="https://play.google.com/store/apps/details?id=com.asrefrigerations.customer"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-emerald-500/50 hover:border-emerald-400 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none">
                  <path d="M4 3.5C4 2.8 4.6 2.3 5.3 2.6L16.2 9.2L12 13.4L4 3.5Z" fill="#00D2FF"/>
                  <path d="M16.2 9.2L20.5 11.8C21.2 12.2 21.2 13.2 20.5 13.6L16.2 16.2L12 12.7L16.2 9.2Z" fill="#FFCE00"/>
                  <path d="M4 21.9C4 22.6 4.6 23.1 5.3 22.8L16.2 16.2L12 12L4 21.9Z" fill="#FF3A44"/>
                  <path d="M12 12.7L4 3.5C3.8 3.8 3.7 4.2 3.7 4.7V20.7C3.7 21.2 3.8 21.6 4 21.9L12 12.7Z" fill="#00E676"/>
                </svg>
                <span>Get Customer App on Google Play</span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <a
                href={`tel:${cityConfig.phone}`}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>{modalCity === 'kadapa' ? `Call Sameer: ${cityConfig.phone}` : `Call Bangalore: ${cityConfig.phone}`}</span>
              </a>

              <button
                onClick={handleResetAndClose}
                className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

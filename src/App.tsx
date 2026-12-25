import React, { useState } from 'react';
import { Language } from './data/translations';
import { CityId } from './data/citiesData';
import { ServiceItem, getServicesForCity, matchServiceForIssue } from './data/servicesData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { NewYearOfferBanner } from './components/NewYearOfferBanner';
import { ServiceHub } from './components/ServiceHub';
import { WhyChooseUs } from './components/WhyChooseUs';
import { GoogleReviews } from './components/GoogleReviews';
import { AppDownloadShowcase } from './components/AppDownloadShowcase';
import { FAQSection } from './components/FAQSection';
import { Footer } from './components/Footer';
import { QRCodeStickerModal } from './components/QRCodeStickerModal';
import { PortalHubModal } from './components/PortalHubModal';
import { BookingModal } from './components/BookingModal';
import { MobileStickyBar } from './components/MobileStickyBar';
import { CitySelectModal } from './components/CitySelectModal';
import { ActiveGeoLocation, ScheduleSelection, resolveStartupLocation } from './services/geoLocation';

export function App() {
  const [lang] = useState<Language>('en');
  const [cityModalOpen, setCityModalOpen] = useState<boolean>(false);
  const [selectedCity, setSelectedCity] = useState<CityId>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCity = params.get('city')?.toLowerCase();
      if (urlCity === 'bangalore' || urlCity === 'kadapa') return urlCity;
      const saved = localStorage.getItem('as_city');
      return saved === 'bangalore' ? 'bangalore' : 'kadapa';
    } catch {
      return 'kadapa';
    }
  });

  const handleSelectCity = (c: CityId) => {
    setSelectedCity(c);
    try {
      localStorage.setItem('as_city', c);
    } catch {
      // ignore storage error
    }
  };

  const [isOffline, setIsOffline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? !navigator.onLine : false;
  });

  React.useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [portalsModalOpen, setPortalsModalOpen] = useState(false);

  // URL Hash Auto-Open for Admin Console (#admin, #portals, #dispatch, #control)
  React.useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#admin' || h === '#portals' || h === '#dispatch' || h === '#control') {
        setPortalsModalOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<ServiceItem['category'] | 'all'>('all');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [activeLocation, setActiveLocation] = useState<ActiveGeoLocation | null>(null);
  const [preSelectedService, setPreSelectedService] = useState<ServiceItem | null>(null);
  const [preSelectedQuantity, setPreSelectedQuantity] = useState<number>(1);
  const [preSelectedPrice, setPreSelectedPrice] = useState<number | undefined>(undefined);
  const [preFilledContact, setPreFilledContact] = useState<{
    name?: string;
    phone?: string;
    area?: string;
    notes?: string;
  } | null>(null);
  const [preFilledSchedule, setPreFilledSchedule] = useState<ScheduleSelection | null>(null);

  // Strict automatic location activation immediately on website load
  React.useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const hasExplicitUrlCity = Boolean(params.get('city'));
    resolveStartupLocation().then((loc) => {
      if (!active || !loc) return;
      setActiveLocation(loc);
      if (!hasExplicitUrlCity) {
        setSelectedCity(loc.city);
        try {
          localStorage.setItem('as_city', loc.city);
        } catch {}
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleExpressBook = (data: {
    appliance: string;
    issue: string;
    city?: CityId;
    area: string;
    phone: string;
    name: string;
    schedule?: ScheduleSelection;
  }) => {
    if (data.city && data.city !== selectedCity) {
      handleSelectCity(data.city);
    }
    const cityServices = getServicesForCity(data.city || selectedCity);
    const matched = matchServiceForIssue(data.appliance, data.issue, cityServices);

    setPreSelectedService(matched);
    setPreSelectedQuantity(1);
    setPreSelectedPrice(matched.price);
    setPreFilledContact({
      name: data.name,
      phone: data.phone,
      area: data.area,
      notes: `${data.appliance}: ${data.issue}`
    });
    setPreFilledSchedule(data.schedule || null);
    setBookingModalOpen(true);
  };

  const handleBookEstimatedService = (
    service: ServiceItem,
    quantity: number,
    total: number
  ) => {
    setPreSelectedService(service);
    setPreSelectedQuantity(quantity);
    setPreSelectedPrice(total);
    setPreFilledContact(null);
    setBookingModalOpen(true);
  };

  const handleBookService = (service: ServiceItem) => {
    setPreSelectedService(service);
    setPreSelectedQuantity(1);
    setPreSelectedPrice(service.price);
    setPreFilledContact(null);
    setBookingModalOpen(true);
  };

  const handleBookDiagnosticIssue = (service: ServiceItem, issueTitle: string) => {
    setPreSelectedService(service);
    setPreSelectedQuantity(1);
    setPreSelectedPrice(service.price);
    setPreFilledContact({ notes: issueTitle });
    setBookingModalOpen(true);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-white text-[#0F172A] font-sans">
      {isOffline && (
        <div className="sticky top-0 z-[100] w-full bg-[#C81E1E] text-white text-xs sm:text-sm font-semibold py-2.5 px-4 text-center">
          No internet connection detected. Check connectivity to ensure real-time booking dispatch.
        </div>
      )}

      <Header
        lang={lang}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onOpenCityModal={() => setCityModalOpen(true)}
        activeLocation={activeLocation}
        searchQuery={globalSearchQuery}
        onSearchChange={(q) => {
          setGlobalSearchQuery(q);
          if (q.trim()) {
            setSelectedCategory('all');
          }
        }}
        onOpenBooking={() => {
          setPreSelectedService(null);
          setPreSelectedPrice(undefined);
          setPreFilledContact(null);
          setPreFilledSchedule(null);
          setBookingModalOpen(true);
        }}
        onOpenQr={() => setQrModalOpen(true)}
        onOpenPortals={() => setPortalsModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-full overflow-x-hidden pb-16 md:pb-0">
        <Hero
          lang={lang}
          selectedCity={selectedCity}
          onSelectCity={handleSelectCity}
          activeLocation={activeLocation}
          onLocationResolved={(loc) => setActiveLocation(loc)}
          onExpressBook={handleExpressBook}
          onOpenBooking={() => {
            setPreSelectedService(null);
            setPreSelectedPrice(undefined);
            setPreFilledContact(null);
            setPreFilledSchedule(null);
            setBookingModalOpen(true);
          }}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setGlobalSearchQuery('');
            const el = document.getElementById('services');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <NewYearOfferBanner
          selectedCity={selectedCity}
          onClaimOffer={() => {
            setPreSelectedService(null);
            setPreSelectedPrice(undefined);
            setPreFilledContact({
              notes: 'New Year 2027 Special Offer (Valid 1st Jan - 5th Jan 2027)'
            });
            setPreFilledSchedule({
              preset: 'custom',
              date: '2027-01-01',
              timeSlot: 'Morning (9:00 AM - 12:00 PM)'
            });
            setBookingModalOpen(true);
          }}
        />

        <ServiceHub
          lang={lang}
          selectedCity={selectedCity}
          activeCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={globalSearchQuery}
          onSearchQueryChange={setGlobalSearchQuery}
          onBookService={handleBookService}
          onBookEstimatedService={handleBookEstimatedService}
          onBookDiagnosticIssue={handleBookDiagnosticIssue}
        />

        <WhyChooseUs
          lang={lang}
          selectedCity={selectedCity}
          onOpenBooking={() => setBookingModalOpen(true)}
        />

        <GoogleReviews lang={lang} selectedCity={selectedCity} />

        <AppDownloadShowcase
          selectedCity={selectedCity}
          onApplyCoupon={() => setBookingModalOpen(true)}
        />

        <FAQSection selectedCity={selectedCity} />
      </main>

      <Footer
        lang={lang}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onOpenBooking={() => setBookingModalOpen(true)}
        onOpenQr={() => setQrModalOpen(true)}
        onOpenPortals={() => setPortalsModalOpen(true)}
      />

      <MobileStickyBar
        lang={lang}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onOpenCityModal={() => setCityModalOpen(true)}
        onOpenBooking={() => {
          setPreSelectedService(null);
          setPreSelectedPrice(undefined);
          setPreFilledContact(null);
          setBookingModalOpen(true);
        }}
        onOpenQr={() => setQrModalOpen(true)}
        onOpenPortals={() => setPortalsModalOpen(true)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        activeLocation={activeLocation}
        onLocationResolved={(loc) => setActiveLocation(loc)}
        preSelectedService={preSelectedService}
        preSelectedQuantity={preSelectedQuantity}
        preSelectedPrice={preSelectedPrice}
        preFilledContact={preFilledContact}
        preFilledSchedule={preFilledSchedule}
        onOpenPortals={() => {
          setBookingModalOpen(false);
          setPortalsModalOpen(true);
        }}
        lang={lang}
      />

      <QRCodeStickerModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />

      <PortalHubModal
        isOpen={portalsModalOpen}
        onClose={() => setPortalsModalOpen(false)}
        selectedCity={selectedCity}
      />

      <CitySelectModal
        isOpen={cityModalOpen}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onClose={() => setCityModalOpen(false)}
      />
    </div>
  );
}

export default App;

import { CityId, CITIES_DATA } from '../data/citiesData';
import { detectCityFromLocation } from '../data/servicesData';

export interface ReverseGeoResult {
  city: CityId;
  locality: string;
  streetAddress: string;
  isMatchedFromCatalog: boolean;
  displayLabel: string;
}

export interface ActiveGeoLocation extends ReverseGeoResult {
  latitude?: number;
  longitude?: number;
  source: 'gps' | 'ip';
}

export type SchedulePreset = 'express' | 'today' | 'tomorrow' | 'next_week' | 'custom';

export interface ScheduleSelection {
  preset: SchedulePreset;
  date: string;
  timeSlot: string;
}

export function getDateIsoOffset(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatFriendlyDate(isoDate: string): string {
  if (!isoDate || isoDate === 'Today') return 'Today';
  const today = getDateIsoOffset(0);
  const tomorrow = getDateIsoOffset(1);
  if (isoDate === today) return 'Today';
  if (isoDate === tomorrow) return 'Tomorrow';
  try {
    const parsed = new Date(`${isoDate}T00:00:00`);
    return parsed.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  } catch {
    return isoDate;
  }
}

const LOCALITY_SYNONYMS: { needle: string; target: string }[] = [
  { needle: 'mariyapuram', target: 'Mariapuram (HQ / Workshop)' },
  { needle: 'mariapuram', target: 'Mariapuram (HQ / Workshop)' },
  { needle: 'lohiya', target: 'Lohiya Nagar' },
  { needle: 'pulivendula road', target: 'Pulivendula Road' },
  { needle: 'rtc bus', target: 'RTC Bus Stand Circle' },
  { needle: 'chinnachowk', target: 'Chinna Chowk' },
  { needle: 'chinna chowk', target: 'Chinna Chowk' },
  { needle: 'peddachowk', target: 'Pedda Chowk' },
  { needle: 'pedda chowk', target: 'Pedda Chowk' },
  { needle: 'akkayapalle', target: 'Akkayapalli' },
  { needle: 'akkayapalli', target: 'Akkayapalli' },
  { needle: 'ngo colony', target: 'NGO Colony' },
  { needle: 'rims', target: 'RIMS Hospital Area' },
  { needle: 'ravindra', target: 'Ravindra Nagar' },
  { needle: 'prakash nagar', target: 'Prakash Nagar' },
  { needle: '1 town', target: '1 Town Area' },
  { needle: 'one town', target: '1 Town Area' },
  { needle: 'yerramukkapalle', target: 'Yerramukkapalli' },
  { needle: 'yerramukkapalli', target: 'Yerramukkapalli' },
  { needle: 'nagarajupet', target: 'Nagarajupalli' },
  { needle: 'nagarajupalli', target: 'Nagarajupalli' },
  { needle: 'almaspet', target: 'Almaspet' },
  { needle: 'co-operative', target: 'Co-operative Colony' },
  { needle: 'cooperative', target: 'Co-operative Colony' },
  { needle: 'madhavaram', target: 'Madhavaram Road' },
  { needle: 'built-up', target: 'Built-Up Circle' },
  { needle: 'seven roads', target: 'Built-Up Circle' },
  { needle: 'devuni kadapa', target: 'Devuni Kadapa' },
  { needle: 'kammanahalli', target: 'Kammanahalli (Branch Hub)' },
  { needle: 'venkateshappa', target: 'Venkateshappa Layout' },
  { needle: 'hrbr', target: 'Kalyan Nagar (HRBR Layout)' },
  { needle: 'kalyan nagar', target: 'Kalyan Nagar (HRBR Layout)' },
  { needle: 'banaswadi', target: 'Banaswadi' },
  { needle: 'hbr layout', target: 'HBR Layout' },
  { needle: 'hennur', target: 'Hennur & Hennur Cross' },
  { needle: 'lingarajapuram', target: 'Lingarajapuram' },
  { needle: 'ramamurthy', target: 'Ramamurthy Nagar' },
  { needle: 'horamavu', target: 'Horamavu' },
  { needle: 'kasturi nagar', target: 'Kasturi Nagar' },
  { needle: 'cooke town', target: 'Cooke Town' },
  { needle: 'cox town', target: 'Cox Town' },
  { needle: 'frazer town', target: 'Frazer Town (Pulikeshi Nagar)' },
  { needle: 'pulikeshi', target: 'Frazer Town (Pulikeshi Nagar)' },
  { needle: 'babusapalya', target: 'Babu Sahib Palya (Babusapalya)' },
  { needle: 'babu sahib', target: 'Babu Sahib Palya (Babusapalya)' },
  { needle: 'kothanur', target: 'Kothanur' },
  { needle: 'richards town', target: 'Richards Town' }
];

const BROAD_IGNORED_TOKENS = [
  'kadapa',
  'cuddapah',
  'ysr',
  'ysr district',
  'ysr kadapa',
  'andhra pradesh',
  'bengaluru',
  'bangalore',
  'bengaluru urban',
  'bangalore urban',
  'karnataka',
  'india'
];

function isBroadRegion(token: string): boolean {
  const clean = token.trim().toLowerCase();
  if (!clean || /^\d{6}$/.test(clean)) return true;
  if (BROAD_IGNORED_TOKENS.includes(clean)) return true;
  if (clean.endsWith(' district') || clean.endsWith(' division') || clean.endsWith(' taluk')) {
    return true;
  }
  return false;
}

function matchCatalogLocality(candidates: string[], city: CityId): string | null {
  const targetLocalities = CITIES_DATA[city].localities;

  for (const raw of candidates) {
    const clean = raw.trim().toLowerCase();
    if (!clean) continue;

    for (const syn of LOCALITY_SYNONYMS) {
      if (clean.includes(syn.needle) && targetLocalities.includes(syn.target)) {
        return syn.target;
      }
    }

    const direct = targetLocalities.find((loc) => {
      const locCore = loc.replace(/\s*\([^)]*\)\s*/g, '').trim().toLowerCase();
      return clean.includes(locCore) || locCore.includes(clean);
    });
    if (direct) return direct;
  }

  return null;
}

export async function resolveReverseGeocodedLocation(
  lat: number,
  lng: number
): Promise<ReverseGeoResult> {
  const candidates: string[] = [];
  const streetParts: string[] = [];
  let detectedCity: CityId = detectCityFromLocation(undefined, lat, lng);

  const [nominatimRes, bdcRes] = await Promise.allSettled([
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
    ),
    fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    )
  ]);

  if (nominatimRes.status === 'fulfilled' && nominatimRes.value.ok) {
    try {
      const data = await nominatimRes.value.json();
      const addr = data.address || {};
      const osmCandidates = [
        addr.neighbourhood,
        addr.suburb,
        addr.quarter,
        addr.residential,
        addr.city_district,
        addr.locality,
        addr.town,
        addr.village,
        addr.hamlet,
        addr.road
      ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);

      candidates.push(...osmCandidates);

      if (typeof data.display_name === 'string') {
        const displayTokens = data.display_name
          .split(',')
          .map((t: string) => t.trim())
          .filter((t: string) => t.length > 1 && !isBroadRegion(t));
        candidates.push(...displayTokens.slice(0, 4));
      }

      const cityText = [addr.city, addr.state_district, addr.county, addr.state, ...candidates]
        .filter(Boolean)
        .join(' ');
      if (cityText) {
        detectedCity = detectCityFromLocation(cityText, lat, lng);
      }

      const cleanStreet = [
        addr.house_number,
        addr.road,
        addr.neighbourhood || addr.suburb || addr.quarter || addr.residential,
        addr.postcode
      ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
      streetParts.push(...cleanStreet);
    } catch {
      // ignore JSON parse failure
    }
  }

  if (bdcRes.status === 'fulfilled' && bdcRes.value.ok) {
    try {
      const bdc = await bdcRes.value.json();
      const infoList = Array.isArray(bdc?.localityInfo?.administrative)
        ? bdc.localityInfo.administrative
        : [];
      const bdcNames = [
        bdc.locality,
        ...infoList
          .slice()
          .sort((a: { order?: number }, b: { order?: number }) => (b.order ?? 0) - (a.order ?? 0))
          .map((item: { name?: string }) => item?.name)
      ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && !isBroadRegion(v));

      candidates.push(...bdcNames);
    } catch {
      // ignore JSON parse failure
    }
  }

  const matched = matchCatalogLocality(candidates, detectedCity);
  const specificFallback = candidates.find((c) => !isBroadRegion(c));
  const resolvedLocality = matched || specificFallback || CITIES_DATA[detectedCity].localities[0];

  const dedupedStreet = Array.from(new Set(streetParts)).join(', ');

  return {
    city: detectedCity,
    locality: resolvedLocality,
    streetAddress:
      dedupedStreet ||
      (specificFallback ? `${specificFallback}, ${CITIES_DATA[detectedCity].name}` : ''),
    isMatchedFromCatalog: Boolean(matched),
    displayLabel: resolvedLocality
  };
}

export async function resolveIpFallbackLocation(): Promise<ActiveGeoLocation | null> {
  try {
    const res = await fetch(
      'https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en'
    );
    if (!res.ok) return null;
    const bdc = await res.json();
    const lat = typeof bdc.latitude === 'number' ? bdc.latitude : undefined;
    const lng = typeof bdc.longitude === 'number' ? bdc.longitude : undefined;
    const textHint = [bdc.city, bdc.locality, bdc.principalSubdivision].filter(Boolean).join(' ');
    const city = detectCityFromLocation(textHint, lat, lng);
    const infoList = Array.isArray(bdc?.localityInfo?.administrative)
      ? bdc.localityInfo.administrative
      : [];
    const candidates = [
      bdc.locality,
      bdc.city,
      ...infoList.map((i: { name?: string }) => i?.name)
    ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && !isBroadRegion(v));

    const matched = matchCatalogLocality(candidates, city);
    const specificFallback = candidates.find((c) => !isBroadRegion(c));
    const locality = matched || specificFallback || CITIES_DATA[city].localities[0];

    return {
      city,
      locality,
      streetAddress: specificFallback ? `${specificFallback}, ${CITIES_DATA[city].name}` : '',
      isMatchedFromCatalog: Boolean(matched),
      displayLabel: locality,
      latitude: lat,
      longitude: lng,
      source: 'ip'
    };
  } catch {
    return null;
  }
}

export function resolveStartupLocation(): Promise<ActiveGeoLocation | null> {
  return new Promise((resolve) => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const geo = await resolveReverseGeocodedLocation(lat, lng);
          resolve({
            ...geo,
            latitude: lat,
            longitude: lng,
            source: 'gps'
          });
        },
        async () => {
          const ipLoc = await resolveIpFallbackLocation();
          resolve(ipLoc);
        },
        { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 }
      );
    } else {
      resolveIpFallbackLocation().then(resolve);
    }
  });
}

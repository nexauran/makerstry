export const STUDIO_ORIGIN = {
  pincode: "670001",
  city: "Kannur",
  state: "Kerala",
  lat: 11.8745,
  lon: 75.3704,
} as const;

export const FREE_SHIPPING_THRESHOLD = 999;

export interface ShippingQuote {
  pincode: string;
  validPincode: boolean;
  city: string | null;
  state: string | null;
  distanceKm: number;
  zoneLabel: string;
  estimatedDays: string;
  baseRate: number;
  shippingFee: number;
  freeShipping: boolean;
  provider: "shiprocket" | "nominatim+postalpincode" | "postal-circle-haversine";
}

// Fallback coordinates by Indian 2-digit PIN prefix (11-85)
const PIN_PREFIX_COORDS: Array<{
  min: number;
  max: number;
  city: string;
  state: string;
  lat: number;
  lon: number;
}> = [
  { min: 11, max: 11, city: "New Delhi", state: "Delhi", lat: 28.6139, lon: 77.209 },
  { min: 12, max: 13, city: "Gurugram", state: "Haryana", lat: 28.4595, lon: 77.0266 },
  { min: 14, max: 16, city: "Chandigarh", state: "Punjab", lat: 30.7333, lon: 76.7794 },
  { min: 17, max: 17, city: "Shimla", state: "Himachal Pradesh", lat: 31.1048, lon: 77.1734 },
  { min: 18, max: 19, city: "Jammu", state: "Jammu & Kashmir", lat: 32.7266, lon: 74.857 },
  { min: 20, max: 28, city: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lon: 80.9462 },
  { min: 30, max: 34, city: "Jaipur", state: "Rajasthan", lat: 26.9124, lon: 75.7873 },
  { min: 36, max: 39, city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lon: 72.5714 },
  { min: 40, max: 44, city: "Mumbai", state: "Maharashtra", lat: 19.076, lon: 72.8777 },
  { min: 45, max: 48, city: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lon: 77.4126 },
  { min: 49, max: 49, city: "Raipur", state: "Chhattisgarh", lat: 21.2514, lon: 81.6296 },
  { min: 50, max: 53, city: "Hyderabad", state: "Telangana / AP", lat: 17.385, lon: 78.4867 },
  { min: 56, max: 59, city: "Bengaluru", state: "Karnataka", lat: 12.9716, lon: 77.5946 },
  { min: 60, max: 64, city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707 },
  { min: 67, max: 67, city: "Kannur / Kozhikode", state: "Kerala", lat: 11.6, lon: 75.6 },
  { min: 68, max: 69, city: "Kochi / Thiruvananthapuram", state: "Kerala", lat: 9.9312, lon: 76.2673 },
  { min: 70, max: 74, city: "Kolkata", state: "West Bengal", lat: 22.5726, lon: 88.3639 },
  { min: 75, max: 77, city: "Bhubaneswar", state: "Odisha", lat: 20.2961, lon: 85.8245 },
  { min: 78, max: 79, city: "Guwahati", state: "Assam / NE", lat: 26.1445, lon: 91.7362 },
  { min: 80, max: 85, city: "Patna", state: "Bihar / Jharkhand", lat: 25.5941, lon: 85.1376 },
];

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getRateForDistance(distanceKm: number): {
  baseRate: number;
  zoneLabel: string;
  estimatedDays: string;
} {
  if (distanceKm <= 50) {
    return {
      baseRate: 39,
      zoneLabel: "Kannur Local",
      estimatedDays: "1–2 days",
    };
  }
  if (distanceKm <= 350) {
    return {
      baseRate: 59,
      zoneLabel: "Kerala & Neighbouring",
      estimatedDays: "2–3 days",
    };
  }
  if (distanceKm <= 800) {
    return {
      baseRate: 79,
      zoneLabel: "South India",
      estimatedDays: "3–4 days",
    };
  }
  if (distanceKm <= 1600) {
    return {
      baseRate: 99,
      zoneLabel: "Metro & Central India",
      estimatedDays: "4–6 days",
    };
  }
  return {
    baseRate: 129,
    zoneLabel: "North & North-East India",
    estimatedDays: "5–7 days",
  };
}

interface GeoCacheEntry {
  validPincode: boolean;
  city: string | null;
  state: string | null;
  distanceKm: number;
  provider: "nominatim+postalpincode" | "postal-circle-haversine";
  expiresAt: number;
}

const geoCache = new Map<string, GeoCacheEntry>();

function lookupCircleFallback(pincode: string): GeoCacheEntry {
  const prefix = Number(pincode.slice(0, 2));
  const match = PIN_PREFIX_COORDS.find(
    (entry) => prefix >= entry.min && prefix <= entry.max
  );
  if (!match) {
    return {
      validPincode: false,
      city: null,
      state: null,
      distanceKm: 650,
      provider: "postal-circle-haversine",
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };
  }
  // Exact Kannur city prefix gets local distance
  const rawKm =
    pincode === STUDIO_ORIGIN.pincode
      ? 5
      : haversineDistanceKm(
          STUDIO_ORIGIN.lat,
          STUDIO_ORIGIN.lon,
          match.lat,
          match.lon
        );
  const roadKm = Math.max(5, Math.round(rawKm * 1.18));
  return {
    validPincode: true,
    city: match.city,
    state: match.state,
    distanceKm: roadKm,
    provider: "postal-circle-haversine",
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  };
}

async function tryShiprocketQuote(
  pincode: string,
  cod: boolean
): Promise<{ rate: number; etd?: string } | null> {
  const email = process.env.SHIPROCKET_EMAIL?.trim();
  const password = process.env.SHIPROCKET_PASSWORD?.trim();
  if (!email || !password) return null;

  try {
    const authRes = await fetch(
      "https://apiv2.shiprocket.in/v1/external/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!authRes.ok) return null;
    const authJson = (await authRes.json()) as { token?: string };
    if (!authJson.token) return null;

    const svcUrl = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${STUDIO_ORIGIN.pincode}&delivery_postcode=${pincode}&weight=0.5&cod=${cod ? 1 : 0}`;
    const svcRes = await fetch(svcUrl, {
      headers: { Authorization: `Bearer ${authJson.token}` },
      signal: AbortSignal.timeout(3000),
    });
    if (!svcRes.ok) return null;
    const svcJson = (await svcRes.json()) as {
      data?: {
        available_courier_companies?: Array<{
          rate?: number;
          etd?: string;
        }>;
      };
    };
    const couriers = svcJson.data?.available_courier_companies ?? [];
    if (couriers.length === 0) return null;
    const sorted = [...couriers].sort(
      (a, b) => Number(a.rate ?? 9999) - Number(b.rate ?? 9999)
    );
    const best = sorted[0];
    if (!best || typeof best.rate !== "number") return null;
    return { rate: Math.round(best.rate), etd: best.etd };
  } catch {
    return null;
  }
}

async function resolveIndianPincodeGeo(pincode: string): Promise<GeoCacheEntry> {
  const cached = geoCache.get(pincode);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }

  const fallback = lookupCircleFallback(pincode);

  try {
    const [postalRes, nomRes] = await Promise.allSettled([
      fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
        signal: AbortSignal.timeout(2500),
      }),
      fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&limit=1`,
        {
          headers: { "User-Agent": "MakersArk-Shipping/1.0 (makersark.in)" },
          signal: AbortSignal.timeout(2500),
        }
      ),
    ]);

    let city = fallback.city;
    let state = fallback.state;
    let validPincode = fallback.validPincode;

    if (postalRes.status === "fulfilled" && postalRes.value.ok) {
      const json = (await postalRes.value.json()) as Array<{
        Status?: string;
        PostOffice?: Array<{ District?: string; State?: string }>;
      }>;
      const first = json?.[0];
      if (first?.Status === "Success" && first.PostOffice?.[0]) {
        validPincode = true;
        city = first.PostOffice[0].District ?? city;
        state = first.PostOffice[0].State ?? state;
      }
    }

    let distanceKm = fallback.distanceKm;
    let provider: GeoCacheEntry["provider"] = fallback.provider;

    if (nomRes.status === "fulfilled" && nomRes.value.ok) {
      const nomJson = (await nomRes.value.json()) as Array<{
        lat?: string;
        lon?: string;
      }>;
      const hit = nomJson?.[0];
      if (hit?.lat && hit?.lon) {
        const lat = Number(hit.lat);
        const lon = Number(hit.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          const straightKm = haversineDistanceKm(
            STUDIO_ORIGIN.lat,
            STUDIO_ORIGIN.lon,
            lat,
            lon
          );
          distanceKm = Math.max(5, Math.round(straightKm * 1.18));
          provider = "nominatim+postalpincode";
        }
      }
    }

    const entry: GeoCacheEntry = {
      validPincode,
      city,
      state,
      distanceKm,
      provider,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };
    geoCache.set(pincode, entry);
    return entry;
  } catch {
    geoCache.set(pincode, fallback);
    return fallback;
  }
}

export async function calculateShippingQuote(input: {
  pincode?: string | null;
  subtotal: number;
  paymentMethod?: string | null;
}): Promise<ShippingQuote> {
  const cleanPin = (input.pincode ?? "").replace(/\D/g, "").slice(0, 6);
  const freeShipping = input.subtotal >= FREE_SHIPPING_THRESHOLD;

  if (!/^[1-9]\d{5}$/.test(cleanPin)) {
    return {
      pincode: cleanPin,
      validPincode: false,
      city: null,
      state: null,
      distanceKm: 0,
      zoneLabel: "Standard India",
      estimatedDays: "3–5 days",
      baseRate: 79,
      shippingFee: input.subtotal <= 0 || freeShipping ? 0 : 79,
      freeShipping,
      provider: "postal-circle-haversine",
    };
  }

  const [geo, shiprocket] = await Promise.all([
    resolveIndianPincodeGeo(cleanPin),
    tryShiprocketQuote(cleanPin, input.paymentMethod === "cod"),
  ]);

  const tier = getRateForDistance(geo.distanceKm);
  const baseRate = shiprocket ? shiprocket.rate : tier.baseRate;
  const shippingFee = input.subtotal <= 0 || freeShipping ? 0 : baseRate;

  return {
    pincode: cleanPin,
    validPincode: geo.validPincode,
    city: geo.city,
    state: geo.state,
    distanceKm: geo.distanceKm,
    zoneLabel: tier.zoneLabel,
    estimatedDays: shiprocket?.etd || tier.estimatedDays,
    baseRate,
    shippingFee,
    freeShipping,
    provider: shiprocket ? "shiprocket" : geo.provider,
  };
}

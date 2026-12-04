export interface GeoPoint {
  lat: string;
  long: string;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface GeoPlace extends GeoCoordinates {
  label: string;
  countryCode?: string;
  countryName?: string;
}

export interface GeoBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    district?: string;
    state?: string;
    country?: string;
    countrycode?: string;
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

const photonApi = "https://photon.komoot.io";

const toGeoPlace = (feature: PhotonFeature): GeoPlace | null => {
  const coordinates = feature.geometry?.coordinates;
  if (!coordinates) return null;

  const [longitude, latitude] = coordinates;
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  const properties = feature.properties;
  const street = [properties?.housenumber, properties?.street]
    .filter(Boolean)
    .join(" ");
  const parts = [
    properties?.name,
    street,
    properties?.city,
    properties?.district,
    properties?.state,
    properties?.country,
  ].filter((part): part is string => Boolean(part?.trim()));
  const label = parts.filter(
    (part, index) =>
      parts.findIndex((candidate) => candidate.toLowerCase() === part.toLowerCase()) === index,
  ).join(", ");

  return {
    label: label || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
    latitude,
    longitude,
    countryCode: properties?.countrycode?.toUpperCase(),
    countryName: properties?.country,
  };
};

async function fetchPhoton(url: string, signal?: AbortSignal): Promise<PhotonResponse> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    referrerPolicy: "strict-origin-when-cross-origin",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Photon geocoding failed with status ${response.status}`);
  }
  return (await response.json()) as PhotonResponse;
}

export async function searchPlacesPhoton(
  address: string,
  options: {
    signal?: AbortSignal;
    limit?: number;
    bounds?: GeoBounds;
    countryCode?: string;
  } = {},
): Promise<GeoPlace[]> {
  const query = new URLSearchParams({
    q: address.trim(),
    limit: String(options.limit ?? 5),
    lang: "en",
  });
  if (options.bounds) {
    const { west, south, east, north } = options.bounds;
    query.set("bbox", `${west},${south},${east},${north}`);
  }

  const result = await fetchPhoton(`${photonApi}/api/?${query.toString()}`, options.signal);
  const countryCode = options.countryCode?.toUpperCase();
  const countryName = countryCode === "IN" ? "india" : undefined;
  return (result.features ?? [])
    .filter((feature) => {
      if (!countryCode) return true;
      const properties = feature.properties;
      return (
        properties?.countrycode?.toUpperCase() === countryCode ||
        properties?.country?.trim().toLowerCase() === countryName
      );
    })
    .map(toGeoPlace)
    .filter((place): place is GeoPlace => place !== null);
}

export async function reverseGeocodePhoton(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<GeoPlace | null> {
  const query = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    lang: "en",
  });
  const result = await fetchPhoton(`${photonApi}/reverse?${query.toString()}`, signal);
  return result.features?.[0] ? toGeoPlace(result.features[0]) : null;
}

export async function geocodeAddressPhoton(
  address: string,
  signal?: AbortSignal,
): Promise<GeoCoordinates | null> {
  const [place] = await searchPlacesPhoton(address, { signal, limit: 1 });
  return place ? { latitude: place.latitude, longitude: place.longitude } : null;
}

export async function geocodeAddress(address: string): Promise<GeoPoint | null> {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) return null;

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&key=${key}`
  );
  const data = await res.json();
  const loc = data?.results?.[0]?.geometry?.location;
  if (!loc) return null;

  return { lat: String(loc.lat), long: String(loc.lng) };
}

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import { MapPin } from "lucide-react";
import {
  reverseGeocodePhoton,
  searchPlacesPhoton,
  type GeoBounds,
  type GeoPlace,
} from "@/utils/geocode";

const INDIA_MAP_BOUNDS: GeoBounds = {
  north: 37.2,
  south: 6.5,
  east: 97.5,
  west: 68,
};

const HALDIA_CENTER: [number, number] = [22.0667, 88.0698];
const INDIA_COUNTRY_CODE = "IN";
const PLACE_SEARCH_DEBOUNCE_MS = 500;

const toFixed6 = (value: number) => value.toFixed(6);
const isValidLat = (value: number) =>
  Number.isFinite(value) && value >= -90 && value <= 90;
const isValidLng = (value: number) =>
  Number.isFinite(value) && value >= -180 && value <= 180;
const isIndiaPlace = (place: GeoPlace) =>
  place.countryCode === INDIA_COUNTRY_CODE ||
  place.countryName?.trim().toLowerCase() === "india";

interface LocationMapPickerProps {
  locationName: string;
  latitude: string;
  longitude: string;
  readOnly?: boolean;
  error?: string;
  onChange: (next: {
    locationName: string;
    latitude: string;
    longitude: string;
  }) => void;
}

const LocationMapPicker: React.FC<LocationMapPickerProps> = ({
  locationName,
  latitude,
  longitude,
  readOnly = false,
  error,
  onChange,
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const onChangeRef = useRef(onChange);
  const valuesRef = useRef({ locationName, latitude, longitude });
  const readOnlyRef = useRef(readOnly);
  const lookupRequestRef = useRef(0);
  const suggestionAbortRef = useRef<AbortController | null>(null);
  const resolvedValueRef = useRef("");
  const resolvedCoordinatesRef = useRef("");
  const lastSyncedCoordsRef = useRef("");
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [suggestions, setSuggestions] = useState<GeoPlace[]>([]);

  onChangeRef.current = onChange;
  valuesRef.current = { locationName, latitude, longitude };
  readOnlyRef.current = readOnly;

  const applyPoint = (place: GeoPlace) => {
    const latStr = toFixed6(place.latitude);
    const lngStr = toFixed6(place.longitude);
    resolvedValueRef.current = place.label;
    resolvedCoordinatesRef.current = `${latStr},${lngStr}`;
    setSuggestions([]);
    setLookupError("");
    setMapError("");
    onChangeRef.current({
      locationName: place.label,
      latitude: latStr,
      longitude: lngStr,
    });
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    const requestId = ++lookupRequestRef.current;
    try {
      const place = await reverseGeocodePhoton(lat, lng);
      if (requestId !== lookupRequestRef.current) return;
      if (!place || !isIndiaPlace(place)) {
        setMapError("Choose a location within India.");
        return;
      }
      applyPoint({ ...place, latitude: lat, longitude: lng });
    } catch (lookupFailure) {
      if (requestId !== lookupRequestRef.current) return;
      console.error("Photon reverse geocoding failed:", lookupFailure);
      setMapError("Could not identify this location. Try another point.");
    }
  };

  useEffect(() => {
    let active = true;

    import("leaflet")
      .then((L) => {
        if (!active || !mapElementRef.current) return;

        leafletRef.current = L;
        const map = L.map(mapElementRef.current, {
          center: HALDIA_CENTER,
          zoom: 11,
          maxBounds: L.latLngBounds(
            [INDIA_MAP_BOUNDS.south, INDIA_MAP_BOUNDS.west],
            [INDIA_MAP_BOUNDS.north, INDIA_MAP_BOUNDS.east],
          ),
          maxBoundsViscosity: 1,
          zoomControl: false,
        });
        mapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        L.control.zoom({ position: "topright" }).addTo(map);

        const FullscreenControl = L.Control.extend({
          onAdd: () => {
            const container = L.DomUtil.create("div", "leaflet-bar");
            const button = document.createElement("button");
            button.type = "button";
            button.title = "Toggle fullscreen";
            button.setAttribute("aria-label", "Toggle map fullscreen");
            button.innerHTML =
              '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
            container.appendChild(button);
            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.on(button, "click", () => {
              const mapContainer = map.getContainer();
              const toggleFullscreen =
                document.fullscreenElement === mapContainer
                  ? document.exitFullscreen()
                  : mapContainer.requestFullscreen();
              void toggleFullscreen.catch((fullscreenFailure: unknown) => {
                console.error("Map fullscreen toggle failed:", fullscreenFailure);
                setMapError("Could not switch the map to fullscreen.");
              });
            });
            return container;
          },
        });
        new FullscreenControl({ position: "topright" }).addTo(map);
        const onFullscreenChange = () => map.invalidateSize();
        document.addEventListener("fullscreenchange", onFullscreenChange);
        map.on("unload", () =>
          document.removeEventListener("fullscreenchange", onFullscreenChange),
        );

        map.on("click", (event) => {
          if (!readOnlyRef.current) {
            void reverseGeocode(event.latlng.lat, event.latlng.lng);
          }
        });
        setMapReady(true);
      })
      .catch((loadFailure: unknown) => {
        if (!active) return;
        console.error("Leaflet map failed to load:", loadFailure);
        setMapError("The map could not be loaded. Check your connection and try again.");
      });

    return () => {
      active = false;
      suggestionAbortRef.current?.abort();
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  useEffect(() => {
    const trimmedLocation = locationName.trim();
    if (
      readOnly ||
      trimmedLocation.length < 2 ||
      trimmedLocation === resolvedValueRef.current
    ) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    suggestionAbortRef.current?.abort();
    suggestionAbortRef.current = controller;
    const timer = setTimeout(() => {
      searchPlacesPhoton(trimmedLocation, {
        signal: controller.signal,
        limit: 10,
        bounds: INDIA_MAP_BOUNDS,
        countryCode: INDIA_COUNTRY_CODE,
      })
        .then((places) => {
          if (!controller.signal.aborted) setSuggestions(places.slice(0, 5));
        })
        .catch((lookupFailure: unknown) => {
          if (controller.signal.aborted) return;
          console.error("Photon place search failed:", lookupFailure);
          setLookupError("Could not look up the address. Check your connection and try again.");
          setSuggestions([]);
        });
    }, PLACE_SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [locationName, readOnly]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!mapReady || !map || !L) return;

    const lat = Number(latitude);
    const lng = Number(longitude);
    const hasCoords =
      latitude !== "" &&
      longitude !== "" &&
      isValidLat(lat) &&
      isValidLng(lng);

    if (!hasCoords) {
      markerRef.current?.remove();
      markerRef.current = null;
      lastSyncedCoordsRef.current = "";
      return;
    }

    const coordsKey = `${lat},${lng}`;
    if (!markerRef.current) {
      const marker = L.marker([lat, lng], {
        title: locationName || "Selected location",
        draggable: !readOnlyRef.current,
        icon: L.divIcon({
          className: "pump-location-marker",
          html: '<svg viewBox="0 0 32 42" aria-hidden="true"><path fill="#e53935" stroke="#fff" stroke-width="1.5" d="M16 1C7.7 1 1 7.7 1 16c0 11 15 25 15 25s15-14 15-25C31 7.7 24.3 1 16 1z"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>',
          iconSize: [32, 42],
          iconAnchor: [16, 42],
        }),
      });
      marker.on("dragend", () => {
        if (!readOnlyRef.current) {
          const point = marker.getLatLng();
          void reverseGeocode(point.lat, point.lng);
        }
      });
      marker.addTo(map);
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current
        .getElement()
        ?.setAttribute("title", locationName || "Selected location");
      if (readOnly) markerRef.current.dragging?.disable();
      else markerRef.current.dragging?.enable();
    }

    if (lastSyncedCoordsRef.current !== coordsKey) {
      map.setView([lat, lng], 14);
      lastSyncedCoordsRef.current = coordsKey;
    }
  }, [mapReady, latitude, longitude, locationName, readOnly]);

  useEffect(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
      !mapReady ||
      readOnly ||
      latitude === "" ||
      longitude === "" ||
      !isValidLat(lat) ||
      !isValidLng(lng) ||
      resolvedCoordinatesRef.current === `${toFixed6(lat)},${toFixed6(lng)}`
    ) {
      return;
    }

    const timer = setTimeout(() => {
      if (
        valuesRef.current.latitude === latitude &&
        valuesRef.current.longitude === longitude
      ) {
        void reverseGeocode(lat, lng);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [mapReady, latitude, longitude, readOnly]);

  const selectPlace = (place: GeoPlace) => {
    lookupRequestRef.current += 1;
    suggestionAbortRef.current?.abort();
    applyPoint(place);
  };

  const handleSearchBlur = async () => {
    const address = searchInputRef.current?.value.trim() ?? "";
    if (
      readOnly ||
      !address ||
      address === resolvedValueRef.current
    ) {
      return;
    }

    suggestionAbortRef.current?.abort();
    const requestId = ++lookupRequestRef.current;
    try {
      const [place] = await searchPlacesPhoton(address, {
        limit: 10,
        bounds: INDIA_MAP_BOUNDS,
        countryCode: INDIA_COUNTRY_CODE,
      });
      if (
        requestId !== lookupRequestRef.current ||
        searchInputRef.current?.value.trim() !== address
      ) {
        return;
      }
      if (!place) {
        setLookupError("Place not found. Choose a suggestion or try another search.");
        return;
      }
      applyPoint(place);
    } catch (lookupFailure) {
      if (requestId !== lookupRequestRef.current) return;
      console.error("Photon address lookup failed:", lookupFailure);
      setLookupError("Could not look up the address. Check your connection and try again.");
    }
  };

  const inputCls =
    "w-full h-10 px-3 border rounded text-[13px] focus:outline-none focus:ring-2 transition-colors border-[#C5CFDB] focus:ring-[#0F2A47]/20 focus:border-[#0F2A47]";
  const searchInputCls =
    "w-full h-10 pl-9 pr-3 border rounded text-[13px] focus:outline-none focus:ring-2 transition-colors border-[#C5CFDB] focus:ring-[#0F2A47]/20 focus:border-[#0F2A47]";

  return (
    <div className="bg-white border border-[#D5DDE6] rounded-md overflow-hidden shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
      <div className="px-4 pt-4 sm:px-6">
        <h2 className="text-base font-semibold text-[#0F2A47]">Location</h2>
      </div>
      <div className="px-6 py-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-[15px] font-medium text-[#3B4957] mb-1.5">
              Location
            </label>
            <div className="relative z-50">
              <MapPin
                size={15}
                className="absolute left-3 top-5 -translate-y-1/2 text-[#7B8896]"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={locationName}
                disabled={readOnly}
                onChange={(event) => {
                  lookupRequestRef.current += 1;
                  resolvedValueRef.current = "";
                  resolvedCoordinatesRef.current = "";
                  setLookupError("");
                  onChangeRef.current({
                    locationName: event.target.value,
                    latitude: "",
                    longitude: "",
                  });
                }}
                onBlur={() => void handleSearchBlur()}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && suggestions[0]) {
                    event.preventDefault();
                    selectPlace(suggestions[0]);
                  }
                }}
                className={searchInputCls}
                placeholder="Search a place (e.g. Haldia)"
                maxLength={200}
                autoComplete="off"
              />
              {!readOnly && suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full z-50 mt-1 max-h-52 overflow-auto rounded border border-[#D5DDE6] bg-white py-1 shadow-lg">
                  {suggestions.map((place, index) => (
                    <li key={`${place.latitude},${place.longitude}`}>
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectPlace(place)}
                        className="w-full px-3 py-2 text-left text-[13px] text-[#17222E] hover:bg-[#F2F5F9]"
                      >
                        {place.label || `Suggestion ${index + 1}`}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {(error || lookupError) && (
              <p className="mt-1 text-xs text-[#A12B2B]">{error || lookupError}</p>
            )}
          </div>
          <div>
            <label className="block text-[15px] font-medium text-[#3B4957] mb-1.5">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              disabled={readOnly}
              onChange={(event) =>
                onChangeRef.current({
                  locationName,
                  latitude: event.target.value,
                  longitude,
                })
              }
              className={inputCls}
              placeholder="e.g. 22.0667"
            />
          </div>
          <div>
            <label className="block text-[15px] font-medium text-[#3B4957] mb-1.5">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              disabled={readOnly}
              onChange={(event) =>
                onChangeRef.current({
                  locationName,
                  latitude,
                  longitude: event.target.value,
                })
              }
              className={inputCls}
              placeholder="e.g. 88.0698"
            />
          </div>
        </div>

        <div
          ref={mapElementRef}
          className="relative z-0 isolate h-64 w-full rounded-md border border-[#D5DDE6] bg-slate-100"
        />
        {mapError ? (
          <p className="text-xs text-[#A12B2B]">{mapError}</p>
        ) : (
          !readOnly && (
            <p className="text-[11px] text-[#7B8896]">
              Search a place, drag the marker, or click the map to pick a location.
            </p>
          )
        )}
      </div>
    </div>
  );
};

export default LocationMapPicker;

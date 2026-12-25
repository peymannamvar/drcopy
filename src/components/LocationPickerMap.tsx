import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, Loader2, MapPin } from 'lucide-react';
import { PRESET_CITIES } from '../data/seed';
import type { GeoLocation } from '../types';

interface LocationPickerMapProps {
  value: GeoLocation;
  onChange?: (location: GeoLocation) => void;
  readOnly?: boolean;
  heightClassName?: string;
}

function createPinIcon() {
  return L.divIcon({
    className: 'doctor-copy-pin',
    html: `
      <div style="
        width: 34px;
        height: 34px;
        border-radius: 9999px 9999px 9999px 4px;
        transform: rotate(-45deg);
        background: #1d4ed8;
        border: 3px solid #ffffff;
        box-shadow: 0 6px 16px rgba(29, 78, 216, 0.42);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="width: 10px; height: 10px; border-radius: 9999px; background: #ffffff; transform: rotate(45deg);"></div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  });
}

export function LocationPickerMap({
  value,
  onChange,
  readOnly = false,
  heightClassName = 'h-[300px]',
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [value.lat, value.lng],
      zoom: readOnly ? 14 : 12,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([value.lat, value.lng], {
      draggable: !readOnly,
      icon: createPinIcon(),
    }).addTo(map);

    if (!readOnly) {
      map.on('click', (event: L.LeafletMouseEvent) => {
        const { lat, lng } = event.latlng;
        marker.setLatLng([lat, lng]);
        onChangeRef.current?.({
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
        });
        setGeoError(null);
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onChangeRef.current?.({
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
        setGeoError(null);
      });
    }

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure Leaflet calculates container size accurately inside modals/tabs
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [readOnly]);

  // Keep map & marker synced when external coordinates change
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const current = markerRef.current.getLatLng();
    const diffLat = Math.abs(current.lat - value.lat);
    const diffLng = Math.abs(current.lng - value.lng);
    if (diffLat > 0.00001 || diffLng > 0.00001) {
      markerRef.current.setLatLng([value.lat, value.lng]);
      mapRef.current.setView([value.lat, value.lng], Math.max(mapRef.current.getZoom(), 13), {
        animate: true,
      });
    }
  }, [value.lat, value.lng]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('مرورگر شما از موقعیت‌یابی خودکار پشتیبانی نمی‌کند.');
      return;
    }

    setLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        onChangeRef.current?.({ lat, lng });
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapRef.current.setView([lat, lng], 15, { animate: true });
        }
        setLocating(false);
      },
      () => {
        setGeoError('دسترسی به موقعیت فعلی مجاز نبود؛ می‌توانید روی نقشه کلیک کنید.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-3">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_CITIES.map((city) => {
              const isSelected =
                Math.abs(value.lat - city.lat) < 0.06 && Math.abs(value.lng - city.lng) < 0.06;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => {
                    onChange?.({ lat: city.lat, lng: city.lng, city: city.name });
                    setGeoError(null);
                  }}
                  className={`h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-blue-700 border-blue-700 text-white dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {city.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5" />
            )}
            <span>مکان فعلی من</span>
          </button>
        </div>
      )}

      <div
        className={`relative w-full ${heightClassName} rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700`}
      >
        <div ref={containerRef} className="w-full h-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>
            {readOnly
              ? 'موقعیت ثبت‌شده مشتری روی نقشه'
              : 'برای تعیین دقیق موقعیت، روی نقشه کلیک کنید یا نشانگر را جابه‌جا نمایید'}
          </span>
        </span>
        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300" dir="ltr">
          {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </span>
      </div>

      {geoError && (
        <p className="text-xs text-amber-700 dark:text-amber-400">{geoError}</p>
      )}
    </div>
  );
}

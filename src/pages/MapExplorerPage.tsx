import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { TemplePlateVisual } from '../components/TemplePlateVisual';
import { useLanguage } from '../context/LanguageContext';
import { TempleSummary } from '../types/temple';

interface MapExplorerPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const MapExplorerPage: React.FC<MapExplorerPageProps> = ({ onNavigate }) => {
  const { bi } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [temples, setTemples] = useState<TempleSummary[]>([]);
  const [stateFilter, setStateFilter] = useState('all');
  const [styleFilter, setStyleFilter] = useState('all');
  const [selectedTemple, setSelectedTemple] = useState<TempleSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/temples')
      .then((r) => {
        if (!r.ok) throw new Error('Unable to load temple coordinates.');
        return r.json();
      })
      .then((data) => {
        // Strictly include only verified coordinates
        const verified = (data.temples ?? []).filter(
          (t: TempleSummary) =>
            t.coordinatesVerified &&
            typeof t.latitude === 'number' &&
            typeof t.longitude === 'number'
        );
        setTemples(verified);
        if (verified.length > 0) setSelectedTemple(verified[0]);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Map load error'))
      .finally(() => setLoading(false));
  }, []);

  const states = useMemo(
    () => Array.from(new Set(temples.map((t) => t.state))).sort(),
    [temples]
  );
  const styles = useMemo(
    () =>
      Array.from(
        new Set(temples.map((t) => t.architecturalStyle).filter((s): s is string => Boolean(s)))
      ).sort(),
    [temples]
  );

  const filteredTemples = useMemo(
    () =>
      temples.filter((t) => {
        if (stateFilter !== 'all' && t.state !== stateFilter) return false;
        if (styleFilter !== 'all' && t.architecturalStyle !== styleFilter) return false;
        return true;
      }),
    [temples, stateFilter, styleFilter]
  );

  // Initialize Leaflet OpenStreetMap once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [17.5, 78.5],
      zoom: 5,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  const lastFitSignatureRef = useRef<string>('');

  // Update markers when filters or selection change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (filteredTemples.length === 0) return;

    const bounds: L.LatLngExpression[] = [];

    for (const temple of filteredTemples) {
      if (temple.latitude == null || temple.longitude == null) continue;
      const isSelected = selectedTemple?.id === temple.id;
      const icon = L.divIcon({
        className: 'temple-map-pin',
        html: `<div style="width:${isSelected ? '18px' : '14px'};height:${
          isSelected ? '18px' : '14px'
        };border-radius:9999px;background:${
          isSelected ? '#9A3412' : '#B58938'
        };border:2px solid #FAF8F4;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      const marker = L.marker([temple.latitude, temple.longitude], { icon });
      marker.bindTooltip(temple.canonicalNameEn, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => {
        setSelectedTemple(temple);
      });
      marker.addTo(layer);
      bounds.push([temple.latitude, temple.longitude]);
    }

    const fitSig = filteredTemples.map((t) => t.id).join(',');
    if (fitSig !== lastFitSignatureRef.current) {
      lastFitSignatureRef.current = fitSig;
      if (bounds.length > 1) {
        map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40], maxZoom: 7 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], 8);
      }
    }
  }, [filteredTemples, selectedTemple]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 text-[#1C1917]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
              {bi('OpenStreetMap Heritage Atlas', 'OpenStreetMap ದೇಗುಲ ನಕ್ಷೆ')}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">
              {bi('Temple Map Explorer', 'ದೇವಾಲಯಗಳ ಭೌಗೋಳಿಕ ನಕ್ಷೆ')}
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              {bi(
                'Displays only records with verified geographic coordinates. Select a marker to inspect architectural and archival details.',
                'ದೃಢೀಕೃತ ಭೌಗೋಳಿಕ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಹೊಂದಿರುವ ದೇವಾಲಯಗಳನ್ನು ಮಾತ್ರ ಇಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label={bi('Filter map by state', 'ರಾಜ್ಯದ ಪ್ರಕಾರ ನಕ್ಷೆ ಫಿಲ್ಟರ್')}
              className="rounded border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All States', 'ಎಲ್ಲಾ ರಾಜ್ಯಗಳು')}</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              aria-label={bi('Filter map by architectural type', 'ವಾಸ್ತುಶೈಲಿಯ ಪ್ರಕಾರ ನಕ್ಷೆ ಫಿಲ್ಟರ್')}
              className="rounded border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A7026] focus:outline-none"
            >
              <option value="all">{bi('All Temple Types', 'ಎಲ್ಲಾ ದೇವಾಲಯ ಶೈಲಿಗಳು')}</option>
              {styles.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* OpenStreetMap Canvas */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-lg border border-stone-300 bg-stone-100">
              <div ref={mapContainerRef} className="h-[520px] w-full" />
            </div>
            <p className="mt-2 text-xs text-stone-500">
              {loading
                ? bi('Loading verified map pins...', 'ದೃಢೀಕೃತ ಸ್ಥಳಗಳನ್ನು ಲೋಡ್ ಮಾಡುತ್ತಿದೆ...')
                : bi(
                    `Showing ${filteredTemples.length} verified location(s) on OpenStreetMap.`,
                    `OpenStreetMap ನಲ್ಲಿ ${filteredTemples.length} ದೃಢೀಕೃತ ಸ್ಥಳಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.`
                  )}
            </p>
          </div>

          {/* Selected Temple Detail Sidebar */}
          <div className="lg:col-span-4">
            {selectedTemple ? (
              <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
                <div className="aspect-[4/3] w-full">
                  <TemplePlateVisual
                    imageUrl={selectedTemple.primaryImage?.imageUrl}
                    alt={selectedTemple.canonicalNameEn}
                    title={bi(selectedTemple.canonicalNameEn, selectedTemple.canonicalNameKn)}
                    subtitle={`${selectedTemple.district}, ${selectedTemple.state}`}
                    architecturalStyle={selectedTemple.architecturalStyle}
                    className="h-full w-full"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-stone-500">
                    {selectedTemple.district}, {selectedTemple.state} ·{' '}
                    {selectedTemple.isSampleData
                      ? bi('Sample Record', 'ಮಾದರಿ ದಾಖಲೆ')
                      : bi('Verified', 'ಪರಿಶೀಲಿತ')}
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#1C1917]">
                    {bi(selectedTemple.canonicalNameEn, selectedTemple.canonicalNameKn)}
                  </h2>

                  <dl className="mt-4 space-y-2 border-t border-stone-100 pt-4 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">{bi('Coordinates', 'ನಿರ್ದೇಶಾಂಕಗಳು')}</dt>
                      <dd className="font-mono text-[#1C1917] tabular-nums">
                        {selectedTemple.latitude?.toFixed(4)}° N, {selectedTemple.longitude?.toFixed(4)}° E
                      </dd>
                    </div>
                    {selectedTemple.dynasty && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500">{bi('Dynasty', 'ರಾಜವಂಶ')}</dt>
                        <dd className="text-right text-[#1C1917]">{selectedTemple.dynasty}</dd>
                      </div>
                    )}
                    {selectedTemple.architecturalStyle && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500">{bi('Style', 'ಶೈಲಿ')}</dt>
                        <dd className="text-right text-[#1C1917]">{selectedTemple.architecturalStyle}</dd>
                      </div>
                    )}
                  </dl>

                  <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-stone-600">
                    {bi(selectedTemple.overviewEn, selectedTemple.overviewKn)}
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'temple', slug: selectedTemple.slug })}
                    className="mt-5 w-full cursor-pointer rounded-md bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#9A7026]"
                  >
                    {bi('Open Full Temple Profile', 'ಪೂರ್ಣ ದೇಗುಲ ವಿವರ ತೆರೆಯಿರಿ')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-stone-200 bg-white p-8 text-center">
                <MapPin className="h-6 w-6 text-[#9A7026]" />
                <p className="mt-3 text-sm text-stone-600">
                  {bi(
                    'Select a marker on the map to view temple details.',
                    'ವಿವರಗಳನ್ನು ನೋಡಲು ನಕ್ಷೆಯ ಮೇಲಿನ ಗುರುತನ್ನು ಆಯ್ಕೆಮಾಡಿ.'
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

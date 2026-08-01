import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cn } from '@/lib/utils';

// Fix Leaflet default icon issues in Webpack/Vite
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapContextType {
  map: L.Map | null;
}
const MapContext = createContext<MapContextType>({ map: null });

interface MapProps {
  center: [number, number]; // [lng, lat]
  zoom?: number;
  children?: React.ReactNode;
  onClick?: (lngLat: { lng: number; lat: number }) => void;
  className?: string;
}

export function Map({ center, zoom = 13, children, onClick, className }: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const leafletMap = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView([center[1], center[0]], zoom);

    // Tile layer: CartoDB Dark Matter (perfect for dark theme app)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20,
    }).addTo(leafletMap);

    L.control.zoom({ position: 'bottomright' }).addTo(leafletMap);

    setMap(leafletMap);

    if (onClick) {
      leafletMap.on('click', (e) => {
        // Prevent click events on markers triggering map click
        if ((e.originalEvent.target as HTMLElement).closest('.leaflet-marker-icon')) return;
        onClick({ lng: e.latlng.lng, lat: e.latlng.lat });
      });
    }

    return () => {
      leafletMap.remove();
    };
  }, []);

  // Update center dynamically
  useEffect(() => {
    if (map) {
      const currentCenter = map.getCenter();
      if (currentCenter.lat !== center[1] || currentCenter.lng !== center[0]) {
        map.setView([center[1], center[0]], zoom);
      }
    }
  }, [center, zoom, map]);

  return (
    <div ref={containerRef} className={cn('w-full h-full relative overflow-hidden rounded-xl border border-brand-border', className)}>
      <MapContext.Provider value={{ map }}>
        {map && children}
      </MapContext.Provider>
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */

interface MarkerContextType {
  marker: L.Marker | null;
}
const MarkerContext = createContext<MarkerContextType>({ marker: null });

interface MapMarkerProps {
  longitude: number;
  latitude: number;
  draggable?: boolean;
  onDrag?: (lngLat: { lng: number; lat: number }) => void;
  children?: React.ReactNode;
}

export function MapMarker({ longitude, latitude, draggable = false, onDrag, children }: MapMarkerProps) {
  const { map } = useContext(MapContext);
  const [marker, setMarker] = useState<L.Marker | null>(null);

  useEffect(() => {
    if (!map) return;

    const hasCustomContent = React.Children.toArray(children).some(
      (child) => React.isValidElement(child) && child.type === MarkerContent
    );

    let icon: L.Icon | L.DivIcon = new L.Icon.Default();

    if (hasCustomContent) {
      icon = L.divIcon({
        className: 'custom-map-marker-container relative',
        html: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
    }

    const leafletMarker = L.marker([latitude, longitude], {
      draggable,
      icon,
    }).addTo(map);

    setMarker(leafletMarker);

    if (onDrag) {
      leafletMarker.on('drag', (e) => {
        const target = e.target as L.Marker;
        const latlng = target.getLatLng();
        onDrag({ lng: latlng.lng, lat: latlng.lat });
      });
    }

    return () => {
      leafletMarker.remove();
    };
  }, [map]);

  // Update marker position
  useEffect(() => {
    if (marker) {
      const currentPos = marker.getLatLng();
      if (currentPos.lat !== latitude || currentPos.lng !== longitude) {
        marker.setLatLng([latitude, longitude]);
      }
    }
  }, [latitude, longitude, marker]);

  return (
    <MarkerContext.Provider value={{ marker }}>
      {marker && children}
    </MarkerContext.Provider>
  );
}

/* ────────────────────────────────────────────────────────── */

export function MarkerContent({ children }: { children: React.ReactNode }) {
  const { marker } = useContext(MarkerContext);
  const [element, setElement] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!marker) return;
    const markerEl = marker.getElement();
    if (markerEl) {
      setElement(markerEl);
    }
  }, [marker]);

  if (!element) return null;
  return ReactDOM.createPortal(children, element);
}

/* ────────────────────────────────────────────────────────── */

export function MarkerLabel({
  children,
  position = 'bottom',
  className,
}: {
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'absolute whitespace-nowrap bg-brand-bg border border-brand-border text-brand-text text-[10px] px-1.5 py-0.5 rounded shadow-lg pointer-events-none z-10 font-sans',
        position === 'top' && '-translate-y-full -top-6 left-1/2 -translate-x-1/2',
        position === 'bottom' && 'translate-y-full -bottom-6 left-1/2 -translate-x-1/2',
        position === 'left' && '-translate-x-full -left-6 top-1/2 -translate-y-1/2',
        position === 'right' && 'translate-x-full -right-6 top-1/2 -translate-y-1/2',
        className
      )}
    >
      {children}
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */

export function MarkerTooltip({ children }: { children: React.ReactNode }) {
  const { marker } = useContext(MarkerContext);
  const [container] = useState(() => document.createElement('div'));

  useEffect(() => {
    if (!marker) return;
    marker.bindTooltip(container, {
      direction: 'top',
      offset: [0, -10],
    });
    return () => {
      marker.unbindTooltip();
    };
  }, [marker]);

  return ReactDOM.createPortal(children, container);
}

/* ────────────────────────────────────────────────────────── */

export function MarkerPopup({ children, className }: { children: React.ReactNode; className?: string }) {
  const { marker } = useContext(MarkerContext);
  const [container] = useState(() => document.createElement('div'));

  useEffect(() => {
    if (!marker) return;
    marker.bindPopup(container, {
      className: cn('custom-leaflet-popup', className),
      maxWidth: 320,
    });
    return () => {
      marker.unbindPopup();
    };
  }, [marker, className]);

  return ReactDOM.createPortal(children, container);
}

import React, { useEffect, useState, useRef } from "react";
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap, useAdvancedMarkerRef } from "@vis.gl/react-google-maps";
import { Attraction } from "../types";
import { Compass, Settings, Key, AlertCircle } from "lucide-react";
import { useGooglePlacePhoto } from "../hooks/useGooglePlacePhoto";
import { getAttractionPhoto } from "../utils/imageMapper";
import DynamicSpotImage from "./DynamicSpotImage";
import { motion } from "motion/react";

// Get the API key from environment variables or global objects
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY";

interface GoogleItineraryMapProps {
  attractions: Attraction[];
  selectedPin: Attraction | null;
  onSelectPin: (pin: Attraction | null) => void;
  activeDay: number;
  destination?: string;
}

// Inner helper component to draw polylines between route locations
function RoutePolyline({ path }: { path: google.maps.LatLngLiteral[] }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !path || path.length < 2 || typeof google === "undefined") return;

    const polyline = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: "#1a237e",
      strokeOpacity: 0.8,
      strokeWeight: 3.5,
      map: map,
    });

    return () => {
      polyline.setMap(null);
    };
  }, [map, path]);

  return null;
}

// Inner helper component to auto-pan and auto-zoom to fit all coordinates
function MapBoundsController({ attractions, selectedPin }: { attractions: Attraction[]; selectedPin: Attraction | null }) {
  const map = useMap();

  // Zoom to fit all active day's attractions
  useEffect(() => {
    if (!map || attractions.length === 0 || typeof google === "undefined") return;

    const bounds = new google.maps.LatLngBounds();
    attractions.forEach((attr) => {
      bounds.extend({ lat: attr.lat, lng: attr.lng });
    });

    map.fitBounds(bounds);

    // If only one attraction, map.fitBounds might make it zoom too much
    if (attractions.length === 1) {
      setTimeout(() => {
        map.setZoom(15);
      }, 100);
    }
  }, [map, attractions]);

  // Pan to selected pin if it changes
  useEffect(() => {
    if (!map || !selectedPin || typeof google === "undefined") return;
    map.panTo({ lat: selectedPin.lat, lng: selectedPin.lng });
    map.setZoom(16);
  }, [map, selectedPin]);

  return null;
}

// Custom Marker component to handle InfoWindows correctly
function AttractionMarker({
  attraction,
  index,
  isSelected,
  onSelect,
  openInfoWindow,
  setOpenInfoWindow
}: {
  attraction: Attraction;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  openInfoWindow: boolean;
  setOpenInfoWindow: (open: boolean) => void;
  key?: React.Key;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: attraction.lat, lng: attraction.lng }}
        onClick={() => {
          onSelect();
          setOpenInfoWindow(true);
        }}
      >
        <Pin
          background={isSelected ? "#7e5700" : "#1a237e"}
          borderColor={isSelected ? "#ffba38" : "#ffffff"}
          glyphColor="#ffffff"
        >
          <div className="text-[10px] font-bold text-white flex items-center justify-center">
            {index + 1}
          </div>
        </Pin>
      </AdvancedMarker>

      {openInfoWindow && (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => setOpenInfoWindow(false)}
          headerDisabled={true}
        >
          <div className="p-2 max-w-xs space-y-1.5 text-on-surface">
            <span className="text-[8px] font-black tracking-wider uppercase text-secondary">
              Day Route Spot {index + 1}
            </span>
            <h4 className="text-xs font-extrabold text-primary">{attraction.name}</h4>
            <p className="text-[10px] text-on-surface-variant leading-snug">
              {attraction.description}
            </p>
            <div className="pt-1 flex flex-wrap gap-1">
              <span className="text-[8px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                {attraction.category}
              </span>
              {attraction.pricing && (
                <span className="text-[8px] font-semibold bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded">
                  💵 {attraction.pricing}
                </span>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function GoogleItineraryMap({
  attractions,
  selectedPin,
  onSelectPin,
  activeDay,
  destination = ""
}: GoogleItineraryMapProps) {
  const [openInfoWindowName, setOpenInfoWindowName] = useState<string | null>(null);

  // Synchronize internal state with selected pin from props
  useEffect(() => {
    if (selectedPin) {
      setOpenInfoWindowName(selectedPin.name);
    } else {
      setOpenInfoWindowName(null);
    }
  }, [selectedPin]);

  if (!hasValidKey) {
    // Elegant Simulated Interactive Map fallback
    const lats = attractions.map((a) => a.lat);
    const lngs = attractions.map((a) => a.lng);
    const minLat = lats.length ? Math.min(...lats) : 0;
    const maxLat = lats.length ? Math.max(...lats) : 0;
    const minLng = lngs.length ? Math.min(...lngs) : 0;
    const maxLng = lngs.length ? Math.max(...lngs) : 0;

    const latRange = maxLat - minLat || 1;
    const lngRange = maxLng - minLng || 1;

    // Map coordinates to percentage positions with padding
    const padding = 0.15;
    const projectedAttractions = attractions.map((attr, idx) => {
      const x = ((attr.lng - minLng) / lngRange) * (1 - 2 * padding) + padding;
      const y = 1 - (((attr.lat - minLat) / latRange) * (1 - 2 * padding) + padding);
      return { attr, x, y, idx };
    });

    return (
      <div className="space-y-4 w-full">
        {/* Map Canvas */}
        <div className="relative w-full aspect-square rounded-3xl overflow-hidden border border-outline-variant/20 bg-slate-50/80 shadow-md flex flex-col justify-between">
          {/* Subtle Grid Pattern Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] opacity-60 pointer-events-none" />
          
          {/* Decorative Compass/Coordinates */}
          <div className="absolute top-4 right-4 text-[9px] font-mono text-slate-400 pointer-events-none select-none text-right">
            <div>LAT: {minLat.toFixed(4)}° to {maxLat.toFixed(4)}°</div>
            <div>LNG: {minLng.toFixed(4)}° to {maxLng.toFixed(4)}°</div>
          </div>

          <div className="absolute inset-0">
            {/* SVG Sequential Route Line */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {projectedAttractions.length > 1 && (
                <path
                  d={projectedAttractions.reduce((acc, curr, i) => {
                    const next = projectedAttractions[i + 1];
                    if (!next) return acc;
                    return `${acc} M ${curr.x * 100}% ${curr.y * 100}% L ${next.x * 100}% ${next.y * 100}%`;
                  }, "")}
                  fill="none"
                  stroke="#4c56af"
                  strokeWidth="3"
                  strokeDasharray="6,4"
                  className="animate-[dash_20s_linear_infinite]"
                  style={{
                    strokeDashoffset: 0,
                  }}
                />
              )}
            </svg>

            {/* Interactive Markers */}
            {projectedAttractions.map(({ attr, x, y, idx }) => {
              const isSelected = selectedPin?.name === attr.name;
              return (
                <div
                  key={`${attr.name}-${idx}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                  style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                >
                  <button
                    onClick={() => onSelectPin(attr)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-lg transition-all duration-300 transform hover:scale-110 relative ${
                      isSelected
                        ? "bg-amber-500 text-white ring-4 ring-amber-300"
                        : "bg-primary text-white hover:bg-primary-container ring-2 ring-white"
                    }`}
                  >
                    {idx + 1}
                    {/* Pulsing ring indicator */}
                    <span className="absolute -inset-1 rounded-full bg-primary/20 animate-ping opacity-75 pointer-events-none" />
                  </button>

                  {/* Simulated Hover Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900/95 text-white text-[10px] font-bold py-1 px-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-30">
                    {attr.name}
                  </div>
                </div>
              );
            })}

            {/* Simulated Floating Info Window */}
            {selectedPin && (
              <div
                className="absolute z-30 -translate-x-1/2 -translate-y-[110%] bg-white border border-slate-200 shadow-xl rounded-2xl p-3.5 max-w-[220px] pointer-events-auto transition-all"
                style={{
                  left: `${
                    (projectedAttractions.find((p) => p.attr.name === selectedPin.name)?.x || 0.5) * 100
                  }%`,
                  top: `${
                    (projectedAttractions.find((p) => p.attr.name === selectedPin.name)?.y || 0.5) * 100
                  }%`,
                }}
              >
                <div className="relative space-y-1">
                  <button
                    onClick={() => onSelectPin(null)}
                    className="absolute -top-1 -right-1 text-slate-400 hover:text-slate-600 font-bold text-xs"
                  >
                    ✕
                  </button>
                  <span className="text-[7px] font-black tracking-wider uppercase text-secondary block">
                    Attraction Route Spot
                  </span>
                  <h4 className="text-[11px] font-extrabold text-primary leading-tight">{selectedPin.name}</h4>
                  <p className="text-[9px] text-on-surface-variant leading-snug line-clamp-2">
                    {selectedPin.description}
                  </p>
                  <div className="pt-1 flex gap-1">
                    <span className="text-[7px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                      {selectedPin.category}
                    </span>
                  </div>
                </div>
                {/* Info Window Pointer */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-slate-200 rotate-45 -mt-1.5" />
              </div>
            )}
          </div>

          <span className="absolute bottom-2.5 left-2.5 bg-primary/95 text-on-primary text-[8px] font-extrabold tracking-widest uppercase rounded py-1 px-2.5 shadow-md backdrop-blur-sm z-10 flex items-center gap-1.5">
            <Compass className="w-3 h-3 animate-spin-slow" /> Map Sandbox • Day {activeDay}
          </span>
        </div>

        {selectedPin && (
          <GlassmorphicDetailPanel
            selectedPin={selectedPin}
            onClose={() => onSelectPin(null)}
            destination={destination}
          />
        )}
      </div>
    );
  }

  // Prep polyline path
  const path: google.maps.LatLngLiteral[] = attractions.map((attr) => ({
    lat: attr.lat,
    lng: attr.lng,
  }));

  return (
    <APIProvider apiKey={API_KEY} version="weekly" libraries={["places"]}>
      <div className="space-y-4 w-full">
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-outline-variant/15 shadow-md">
          <Map
            defaultCenter={path[0] || { lat: 22.7196, lng: 75.8577 }}
            defaultZoom={13}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
            style={{ width: "100%", height: "100%" }}
            disableDefaultUI={false}
            clickableIcons={true}
          >
            {/* Automatically adjust bounds and handle active pans */}
            <MapBoundsController attractions={attractions} selectedPin={selectedPin} />

            {/* Draw sequential route lines */}
            <RoutePolyline path={path} />

            {/* Draw custom advanced interactive markers */}
            {attractions.map((attr, idx) => {
              const isSelected = selectedPin?.name === attr.name;
              return (
                <AttractionMarker
                  key={`${attr.name}-${idx}`}
                  attraction={attr}
                  index={idx}
                  isSelected={isSelected}
                  onSelect={() => onSelectPin(attr)}
                  openInfoWindow={openInfoWindowName === attr.name}
                  setOpenInfoWindow={(open) => {
                    if (open) {
                      setOpenInfoWindowName(attr.name);
                      onSelectPin(attr);
                    } else {
                      setOpenInfoWindowName(null);
                      onSelectPin(null);
                    }
                  }}
                />
              );
            })}
          </Map>
          <span className="absolute bottom-2.5 left-2.5 bg-primary text-on-primary text-[8px] font-extrabold tracking-widest uppercase rounded py-1 px-2 shadow-md backdrop-blur-sm bg-opacity-90 z-10">
            Google Map • Day {activeDay}
          </span>
        </div>

        {selectedPin && (
          <GlassmorphicDetailPanel
            selectedPin={selectedPin}
            onClose={() => onSelectPin(null)}
            destination={destination}
          />
        )}
      </div>
    </APIProvider>
  );
}

// Sub-component nested inside APIProvider to consume maps context for useGooglePlacePhoto
function GlassmorphicDetailPanel({
  selectedPin,
  onClose,
  destination
}: {
  selectedPin: Attraction;
  onClose: () => void;
  destination: string;
}) {
  const { photoUrl, loading } = useGooglePlacePhoto(selectedPin);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-3 bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 space-y-2 shadow-md relative overflow-hidden"
    >
      <button
        onClick={onClose}
        className="absolute top-2.5 right-2.5 w-5 h-5 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center text-[9px] font-bold z-10 transition-colors"
      >
        ✕
      </button>

      <div className="h-28 -mx-3 -mt-3 relative overflow-hidden bg-slate-50">
        {loading ? (
          <div className="absolute inset-0 bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 animate-pulse" />
        ) : (
          <img
            src={photoUrl || getAttractionPhoto(selectedPin)}
            alt={selectedPin.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
        <span className="absolute bottom-2 left-3 text-[8px] font-bold text-white bg-secondary/80 px-1.5 py-0.5 rounded uppercase tracking-wider">
          {selectedPin.category}
        </span>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs font-extrabold text-primary">{selectedPin.name}</h4>
        <p className="text-[10px] text-on-surface-variant leading-tight">{selectedPin.description}</p>
        <p className="text-[9px] text-outline italic">📌 {selectedPin.address}</p>
      </div>
    </motion.div>
  );
}

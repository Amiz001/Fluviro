import { useState, useCallback, useEffect } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  HeatmapLayer,
  MarkerF,
} from "@react-google-maps/api";

const LIBRARIES = ["visualization"];

const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };

const MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#E6FAFF" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#00377F" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#2695EB" }, { weight: 1 }],
  },
  {
    featureType: "administrative.country",
    elementType: "labels.text.fill",
    stylers: [{ color: "#00377F" }],
  },
  {
    featureType: "administrative.province",
    elementType: "geometry.stroke",
    stylers: [{ color: "#2695EB" }, { weight: 0.8 }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#5ba7e1" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#00377F" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#E6FAFF" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#1C1C1C" }],
  },
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#F0EBE8" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#E6FAFF" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#00377F" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#d4ecd4" }],
  },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

const FILTER_OPTIONS = [
  { label: "All districts", value: "all" },
  { label: "High usage (>200 L)", value: "high" },
  { label: "Medium (100–200 L)", value: "medium" },
  { label: "Low (<100 L)", value: "low" },
];

const RADIUS_OPTIONS = [
  { label: "Small", value: 20 },
  { label: "Medium", value: 35 },
  { label: "Large", value: 50 },
];

export default function WaterUsageHeatmap({
  dataPoints = [],
  renderMode = "heatmap",
  focusPoint = null,
}) {
  const [map, setMap] = useState(null);
  const [filter, setFilter] = useState("all");
  const [radius, setRadius] = useState(35);
  const [opacity, setOpacity] = useState(0.8);
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: googleMapsApiKey || "",
    libraries: LIBRARIES,
  });

  const onLoad = useCallback((mapInstance) => setMap(mapInstance), []);
  const onUnmount = useCallback(() => setMap(null), []);

  const normalizedData = dataPoints
    .map((point) => ({
      lat: Number(point?.lat),
      lng: Number(point?.lng ?? point?.lon),
      weight: Number(point?.weight || 0),
    }))
    .filter(
      (point) =>
        Number.isFinite(point.lat) &&
        Number.isFinite(point.lng) &&
        Number.isFinite(point.weight) &&
        point.weight > 0,
    );

  const filteredData = normalizedData.filter((d) => {
    if (filter === "high") return d.weight > 200;
    if (filter === "medium") return d.weight >= 100 && d.weight <= 200;
    if (filter === "low") return d.weight < 100;
    return true;
  });

  const heatmapData = isLoaded
    ? filteredData.map((d) => ({
        location: new window.google.maps.LatLng(d.lat, d.lng),
        weight: d.weight,
      }))
    : [];

  const heatmapOptions = {
    radius,
    opacity,
    gradient: [
      "rgba(255, 255, 0, 0)",
      "rgba(255, 255, 0, 0.45)",
      "rgba(255, 165, 0, 0.7)",
      "rgba(255, 85, 0, 0.85)",
      "rgba(220, 38, 38, 1)",
    ],
    maxIntensity:
      filteredData.length > 0
        ? Math.max(...filteredData.map((point) => Number(point.weight) || 0))
        : 320,
    dissipating: true,
  };

  const totalUsage = filteredData.reduce((sum, d) => sum + d.weight, 0);
  const avgUsage =
    filteredData.length > 0 ? Math.round(totalUsage / filteredData.length) : 0;

  const markerData = filteredData;

  useEffect(() => {
    if (!map || !focusPoint) return;

    const lat = Number(focusPoint.lat);
    const lng = Number(focusPoint.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    map.panTo({ lat, lng });
    map.setZoom(13);
  }, [map, focusPoint]);

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-64 bg-[#F0EBE8] rounded-2xl">
        <p className="text-[#991B1B] text-sm">
          Failed to load Google Maps. Check your API key.
        </p>
      </div>
    );
  }

  if (!googleMapsApiKey) {
    return (
      <div className="flex items-center justify-center h-64 bg-[#F0EBE8] rounded-2xl">
        <p className="text-[#991B1B] text-sm">
          Missing Google Maps API key. Set VITE_GOOGLE_MAPS_KEY in your frontend
          .env file.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden">
      {/* Map */}
      {isLoaded ? (
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "520px" }}
          center={SRI_LANKA_CENTER}
          zoom={8}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            styles: MAP_STYLES,
            disableDefaultUI: false,
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
            restriction: {
              latLngBounds: {
                north: 10.0,
                south: 5.7,
                east: 82.1,
                west: 79.3,
              },
              strictBounds: false,
            },
          }}
        >
          {renderMode === "markers" ? (
            markerData.map((point, index) => (
              <MarkerF
                key={`${point.lat}-${point.lng}-${index}`}
                position={{ lat: Number(point.lat), lng: Number(point.lng) }}
              />
            ))
          ) : (
            <HeatmapLayer data={heatmapData} options={heatmapOptions} />
          )}
        </GoogleMap>
      ) : (
        <div className="flex items-center justify-center h-[520px] bg-[#E6FAFF]">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#2695EB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-[#00377F]">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const DEFAULT_CENTER = [106.7009, 10.7769];

function MapView({ selectedLocation, onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const locationChangeRef = useRef(onLocationChange);
  const coordsRef = useRef(selectedLocation?.coords || DEFAULT_CENTER);

  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const hasValidToken = Boolean(token && token !== "pk.YOUR_PUBLIC_TOKEN");

  useEffect(() => {
    locationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (selectedLocation?.coords) {
      coordsRef.current = selectedLocation.coords;
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (!hasValidToken || !containerRef.current) return;

    mapboxgl.accessToken = token;
    const initialCoords = coordsRef.current;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: initialCoords,
      zoom: 12,
    });

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(initialCoords)
      .addTo(map);

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm tại TP.HCM...",
    });

    map.addControl(geocoder, "top-left");

    geocoder.on("result", (event) => {
      const center = event.result?.center;
      const placeName = event.result?.place_name || "Địa điểm đã chọn";
      if (Array.isArray(center) && center.length === 2) {
        const coords = [
          Number(center[0].toFixed(4)),
          Number(center[1].toFixed(4)),
        ];
        marker.setLngLat(coords);
        map.flyTo({ center: coords, zoom: 14 });
        locationChangeRef.current?.({ coords, label: placeName });
      }
    });

    map.on("click", (event) => {
      const { lng, lat } = event.lngLat;
      const coords = [Number(lng.toFixed(4)), Number(lat.toFixed(4))];
      marker.setLngLat(coords);
      locationChangeRef.current?.({
        coords,
        label: `Tọa độ [${coords[0]}, ${coords[1]}]`,
      });
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [hasValidToken, token]);

  useEffect(() => {
    if (selectedLocation?.coords && mapRef.current && markerRef.current) {
      markerRef.current.setLngLat(selectedLocation.coords);
      mapRef.current.easeTo({ center: selectedLocation.coords });
    }
  }, [selectedLocation]);

  if (!hasValidToken) {
    return (
      <div className="map-fallback" role="alert">
        Chưa có VITE_MAPBOX_TOKEN thật trong .env.local. Dán token pk. rồi lưu
        file và chạy lại npm run dev.
      </div>
    );
  }

  return (
    <div className="map-card">
      <div className="map-header-row">
        <strong>Bản đồ tương tác (Mapbox)</strong>
        <span className="map-coords">
          {selectedLocation?.coords
            ? `[${selectedLocation.coords[0]}, ${selectedLocation.coords[1]}]`
            : `[${DEFAULT_CENTER[0]}, ${DEFAULT_CENTER[1]}]`}
        </span>
      </div>
      <div ref={containerRef} className="map-canvas" />
      <p className="map-caption">
        {selectedLocation?.label ||
          "Nhấp vào bản đồ hoặc dùng ô tìm kiếm để chọn vị trí."}
      </p>
    </div>
  );
}

export default MapView;

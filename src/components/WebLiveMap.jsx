import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, MapPin, Navigation } from 'lucide-react';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function WebLiveMap({
  pickupCoords,
  dropCoords,
  pickupLabel,
  dropLabel,
  freeCaptains,
  activeRide,
  distanceKm,
  height = 270,
  onPickMapPoint,
}) {
  const mapElRef = useRef(null);
  const mapInstRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [pickMode, setPickMode] = useState('drop'); // 'drop' | 'pickup'
  const [routePts, setRoutePts] = useState([]);
  const [leafletFailed, setLeafletFailed] = useState(false);

  const effectivePickup = activeRide?.pickup_lat
    ? { lat: Number(activeRide.pickup_lat), lng: Number(activeRide.pickup_lng) }
    : pickupCoords;

  const effectiveDrop = activeRide?.drop_lat
    ? { lat: Number(activeRide.drop_lat), lng: Number(activeRide.drop_lng) }
    : dropCoords;

  // Fetch road route via OSRM whenever endpoints change
  useEffect(() => {
    let cancelled = false;
    if (!effectivePickup || !effectiveDrop) {
      setRoutePts([]);
      return undefined;
    }
    (async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${effectivePickup.lng},${effectivePickup.lat};${effectiveDrop.lng},${effectiveDrop.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        const coords = data?.routes?.[0]?.geometry?.coordinates;
        if (!cancelled && Array.isArray(coords) && coords.length >= 2) {
          setRoutePts(coords.map((c) => [c[1], c[0]]));
          return;
        }
      } catch (_) {}
      if (!cancelled) {
        setRoutePts([
          [effectivePickup.lat, effectivePickup.lng],
          [effectiveDrop.lat, effectiveDrop.lng],
        ]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    effectivePickup?.lat,
    effectivePickup?.lng,
    effectiveDrop?.lat,
    effectiveDrop?.lng,
  ]);

  // Initialize Leaflet map once
  useEffect(() => {
    const L = window.L;
    if (!L || !mapElRef.current) {
      setLeafletFailed(true);
      return undefined;
    }
    setLeafletFailed(false);
    if (!mapInstRef.current) {
      const center = effectivePickup || { lat: 26.465, lng: 79.515 };
      const map = L.map(mapElRef.current, {
        center: [center.lat, center.lng],
        zoom: 14,
        zoomControl: true,
      });
      L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}', {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20,
        attribution: '&copy; Google / GoTurant',
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapInstRef.current = map;

      setTimeout(() => {
        try {
          map.invalidateSize();
        } catch (_) {}
      }, 150);
    }

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && mapElRef.current) {
      ro = new ResizeObserver(() => {
        try {
          mapInstRef.current?.invalidateSize();
        } catch (_) {}
      });
      ro.observe(mapElRef.current);
    }

    return () => {
      if (ro) ro.disconnect();
      if (mapInstRef.current) {
        mapInstRef.current.remove();
        mapInstRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Wire map click to update Pickup or Drop pin
  useEffect(() => {
    const map = mapInstRef.current;
    if (!map) return undefined;
    const handleClick = (e) => {
      if (activeRide) return;
      onPickMapPoint?.(pickMode, { lat: e.latlng.lat, lng: e.latlng.lng });
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [pickMode, activeRide, onPickMapPoint]);

  // Redraw markers & polylines cleanly
  useEffect(() => {
    const L = window.L;
    const map = mapInstRef.current;
    const grp = layerGroupRef.current;
    if (!L || !map || !grp) return;

    grp.clearLayers();
    const boundsPts = [];

    if (effectivePickup) {
      const pIcon = L.divIcon({
        className: 'gt-pickup-div',
        html: '<div class="gt-pickup-wrap"><div class="gt-pickup-pill">Pickup Point</div><div class="gt-pickup-dot"></div></div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([effectivePickup.lat, effectivePickup.lng], { icon: pIcon })
        .bindPopup(`<b>Pickup Point</b><br/>${escapeHtml(activeRide?.pickup_name || pickupLabel)}`)
        .addTo(grp);
      boundsPts.push([effectivePickup.lat, effectivePickup.lng]);
    }

    if (effectiveDrop) {
      const dIcon = L.divIcon({
        className: 'gt-pickup-div',
        html: '<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;"><div style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,0.25);margin-bottom:3px;">Drop</div><div style="width:18px;height:18px;border-radius:50%;background:#dc2626;border:3px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.25);"></div></div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([effectiveDrop.lat, effectiveDrop.lng], { icon: dIcon })
        .bindPopup(`<b>Drop Point</b><br/>${escapeHtml(activeRide?.drop_name || dropLabel)}`)
        .addTo(grp);
      boundsPts.push([effectiveDrop.lat, effectiveDrop.lng]);
    }

    if (routePts.length >= 2) {
      L.polyline(routePts, {
        color: '#1e3a8a',
        weight: 8,
        opacity: 0.9,
      }).addTo(grp);
      L.polyline(routePts, {
        color: '#2563eb',
        weight: 4.5,
        opacity: 0.95,
      }).addTo(grp);
    }

    // Active ride live Captain marker
    const capLat = Number(activeRide?.captains?.current_lat);
    const capLng = Number(activeRide?.captains?.current_lng);
    if (activeRide && Number.isFinite(capLat) && Number.isFinite(capLng) && capLat !== 0) {
      const cIcon = L.divIcon({
        className: 'gt-pickup-div',
        html: '<div class="gt-captain-pill">🚕 Captain</div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([capLat, capLng], { icon: cIcon })
        .bindPopup(
          `<b>${escapeHtml(activeRide.captains?.profiles?.full_name || 'Captain')}</b> (${escapeHtml(activeRide.captains?.captain_code || '')})`
        )
        .addTo(grp);
      boundsPts.push([capLat, capLng]);
    } else if (!activeRide) {
      // Nearby live free Captains
      for (const cap of (freeCaptains || []).slice(0, 20)) {
        const lat = Number(cap.current_lat);
        const lng = Number(cap.current_lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0) continue;
        L.circleMarker([lat, lng], {
          radius: 7,
          color: '#ffffff',
          weight: 2,
          fillColor: '#16a34a',
          fillOpacity: 0.95,
        })
          .bindTooltip(`${String(cap.vehicle_category || 'ride').toUpperCase()} Available`)
          .addTo(grp);
      }
    }

    if (boundsPts.length >= 2) {
      try {
        map.fitBounds(L.latLngBounds(boundsPts), { padding: [46, 46], maxZoom: 16 });
      } catch (_) {}
    } else if (effectivePickup) {
      map.setView([effectivePickup.lat, effectivePickup.lng], 14);
    }
  }, [
    effectivePickup?.lat,
    effectivePickup?.lng,
    effectiveDrop?.lat,
    effectiveDrop?.lng,
    pickupLabel,
    dropLabel,
    routePts,
    freeCaptains,
    activeRide,
  ]);

  return (
    <div className="web-map-card">
      <div className="web-map-toolbar">
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Navigation size={14} color="#ffca20" />
          {activeRide
            ? `Live Trip Map (${activeRide.status?.toUpperCase()})`
            : effectiveDrop
              ? `Route Preview • ${distanceKm} km`
              : `Live Radar (${(freeCaptains || []).length} Captains online)`}
        </span>

        {!activeRide && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`web-map-pill ${pickMode === 'pickup' ? 'active' : ''}`}
              onClick={() => setPickMode('pickup')}
            >
              <Crosshair size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Tap = Pickup
            </button>
            <button
              type="button"
              className={`web-map-pill ${pickMode === 'drop' ? 'active' : ''}`}
              onClick={() => setPickMode('drop')}
            >
              <MapPin size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Tap = Drop
            </button>
          </div>
        )}
      </div>

      {leafletFailed ? (
        <div style={{ padding: 28, textAlign: 'center', minHeight: 330, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <img
            src="./images/hero_trio.jpg"
            alt="GoTurant Fleet"
            style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 16, marginBottom: 10 }}
          />
          <p style={{ fontSize: 12.5, color: '#4b5563', fontWeight: 700 }}>
            Live Map tiles blocked or offline. Refresh page to view live route & pins.
          </p>
        </div>
      ) : (
        <div ref={mapElRef} style={{ width: '100%', height, background: '#e5e7eb' }} />
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import wearableService from '../services/wearable.service';

export interface Coords { latitude: number; longitude: number; }
export interface VenueDistance { venueName: string; latitude: number; longitude: number; distance: number; }

export const VENUES = [
  { name: 'Estadio Laika Arena', latitude: 19.3900, longitude: -99.1400 },
  { name: 'Foro Sol Monumental', latitude: 19.4030, longitude: -99.0960 },
  { name: 'Club Omnia Club', latitude: 19.4326, longitude: -99.1332 },
  { name: 'Centro de Exposiciones Laika Center', latitude: 19.4270, longitude: -99.1670 },
  { name: 'Arena Ciudad de México', latitude: 19.4975, longitude: -99.1825 },
];

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useGeolocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [closest, setClosest] = useState<VenueDistance | null>(null);
  const [distances, setDistances] = useState<VenueDistance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const onLocationUpdate = (location: { latitude: number; longitude: number; accuracy: number | null }) => {
      if (!active) return;
      const c: Coords = { latitude: location.latitude, longitude: location.longitude };
      updateLocationData(c);
    };

    const initLocation = async () => {
      try {
        await wearableService.startLocationUpdates(onLocationUpdate);
      } catch (e) {
        console.warn('[useGeolocation] Location init failed:', e);
      }
      if (active) setLoading(false);
    };

    initLocation();

    return () => {
      active = false;
      wearableService.stopLocationUpdates(onLocationUpdate);
    };
  }, []);

  const updateLocationData = (c: Coords) => {
    setCoords(c);
    setLoading(false);
    const d: VenueDistance[] = VENUES.map(v => ({
      venueName: v.name, latitude: v.latitude, longitude: v.longitude,
      distance: Math.round(calculateDistance(c.latitude, c.longitude, v.latitude, v.longitude)),
    })).sort((a, b) => a.distance - b.distance);
    setDistances(d);
    setClosest(d[0] || null);
  };

  const simulateLocation = (latitude: number, longitude: number) => {
    wearableService.simulateLocation(latitude, longitude);
  };

  const resetToRealLocation = async () => {
    setLoading(true);
    await wearableService.resetToRealLocation();
  };

  return {
    coords: coords || { latitude: 19.4326, longitude: -99.1332 },
    loading, distances, closest,
    simulateLocation, resetToRealLocation,
  };
}

export default useGeolocation;

import * as Location from 'expo-location';

export type Coordinates = { latitude: number; longitude: number };

export async function requestCurrentLocation(): Promise<{
  coords: Coordinates;
  label: string;
} | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const coords = { latitude: position.coords.latitude, longitude: position.coords.longitude };

  const [place] = await Location.reverseGeocodeAsync(coords).catch(() => []);
  const label = place ? [place.city, place.region].filter(Boolean).join(', ') : '';

  return { coords, label };
}

// Haversine distance in miles between two lat/lng points.
export function distanceInMiles(a: Coordinates, b: Coordinates): number {
  const R = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

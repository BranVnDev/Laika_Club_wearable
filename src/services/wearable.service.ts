import { Accelerometer } from 'expo-sensors';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

export const BACKGROUND_LOCATION_TASK = 'LAIKA_WATCH_BG_LOCATION';

TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error || !data) return;
  const { locations } = data as any;
  console.log('[WatchBG] Background location:', locations);
});

class WearableService {
  private accelSubscription: any = null;
  private locationSubscription: any = null;
  private locationPermission = false;
  private locationListeners: Array<(coords: { latitude: number; longitude: number; accuracy: number | null }) => void> = [];
  private simulatedCoords: { latitude: number; longitude: number } | null = null;

  constructor() {
    try {
      if (Accelerometer && typeof Accelerometer.setUpdateInterval === 'function') {
        Accelerometer.setUpdateInterval(100);
      }
    } catch (e) {
      console.warn('[WearableService] Accelerometer is not available or failed to initialize:', e);
    }
  }

  async requestLocationPermissions(): Promise<boolean> {
    try {
      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== 'granted') return false;
      this.locationPermission = true;
      if (Platform.OS !== 'web') {
        const { status: bg } = await Location.requestBackgroundPermissionsAsync();
        return bg === 'granted';
      }
      return true;
    } catch { return false; }
  }

  startAccelerometer(onData: (data: { x: number; y: number; z: number }) => void) {
    this.stopAccelerometer();
    try {
      this.accelSubscription = Accelerometer.addListener(onData);
    } catch (e) {
      console.warn('[WearableService] Accelerometer not available:', e);
    }
  }

  stopAccelerometer() {
    if (this.accelSubscription) {
      this.accelSubscription.remove();
      this.accelSubscription = null;
    }
  }

  private broadcastLocation(coords: { latitude: number; longitude: number; accuracy: number | null }) {
    this.locationListeners.forEach((listener) => {
      try {
        listener(coords);
      } catch (err) {
        console.warn('[WearableService] Error inside location observer:', err);
      }
    });
  }

  async startLocationUpdates(onLocation: (coords: { latitude: number; longitude: number; accuracy: number | null }) => void) {
    this.locationListeners.push(onLocation);

    if (this.simulatedCoords) {
      onLocation({
        latitude: this.simulatedCoords.latitude,
        longitude: this.simulatedCoords.longitude,
        accuracy: 1,
      });
    }

    if (this.locationSubscription) return;

    if (!this.locationPermission) {
      const granted = await this.requestLocationPermissions();
      if (!granted) return;
    }

    try {
      this.locationSubscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 5 },
        (loc) => {
          if (!this.simulatedCoords) {
            this.broadcastLocation({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              accuracy: loc.coords.accuracy,
            });
          }
        }
      );
    } catch (e) {
      console.warn('[WearableService] Location services not available:', e);
    }
  }

  stopLocationUpdates(onLocation?: (coords: { latitude: number; longitude: number; accuracy: number | null }) => void) {
    if (onLocation) {
      this.locationListeners = this.locationListeners.filter((l) => l !== onLocation);
    } else {
      this.locationListeners = [];
    }

    if (this.locationListeners.length === 0 && this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
  }

  simulateLocation(latitude: number, longitude: number) {
    this.simulatedCoords = { latitude, longitude };
    this.broadcastLocation({ latitude, longitude, accuracy: 1 });
  }

  async resetToRealLocation() {
    this.simulatedCoords = null;
    try {
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      this.broadcastLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      });
    } catch (e) {
      console.warn('[WearableService] Failed to fetch current position for reset:', e);
    }
  }

  async startBackgroundLocation() {
    if (Platform.OS === 'web') return;
    try {
      const started = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      if (started) return;
      await this.requestLocationPermissions();
      await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 30000,
        distanceInterval: 50,
        foregroundService: {
          notificationTitle: 'Laika Watch GPS',
          notificationBody: 'Monitoreando cercanía a recintos.',
          notificationColor: '#FF2353',
        },
      });
    } catch {}
  }

  async stopBackgroundLocation() {
    if (Platform.OS === 'web') return;
    try {
      const started = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      if (started) await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    } catch {}
  }

  async getCurrentPosition(): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    } catch { return null; }
  }
}

const wearableService = new WearableService();
export default wearableService;

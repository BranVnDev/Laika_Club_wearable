import { useEffect, useRef, useState } from 'react';
import { useAccelerometer } from './useAccelerometer';
import { useGeolocation } from './useGeolocation';
import websocketService from '../services/websocket.service';
import notificationService from '../services/notification.service';
import usuarioService, { Ticket } from '../services/usuario.service';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useWearableGestures(onWristRaiseCallback?: () => void) {
  const {
    isWristRaised,
    isFallDetected,
    gestureType,
    simulateWristRaise,
    simulateFall,
  } = useAccelerometer();

  const {
    coords,
    distances,
    closest,
    simulateLocation,
    resetToRealLocation,
  } = useGeolocation();

  const [activeTickets, setActiveTickets] = useState<Ticket[]>([]);
  const lastProximityAlert = useRef<Record<string, number>>({});

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const tickets = await usuarioService.getMyTickets();
        setActiveTickets(tickets.filter((t) => t.status === 'valid'));
      } catch (e) {
        console.warn('[useWearableGestures] Error fetching tickets:', e);
      }
    };
    fetchTickets();
  }, []);

  useEffect(() => {
    if (isWristRaised) {
      if (onWristRaiseCallback) {
        onWristRaiseCallback();
      }
      websocketService.send('wrist_raise_detected', {
        timestamp: new Date().toISOString(),
      });
    }
  }, [isWristRaised]);

  useEffect(() => {
    if (isFallDetected) {
      handleFallEmergency();
    }
  }, [isFallDetected]);

  useEffect(() => {
    if (!closest) return;

    const venueName = closest.venueName;
    const distance = closest.distance;
    const now = Date.now();

    const hasTicketForVenue = activeTickets.some(
      (t) =>
        t.venue_name?.toLowerCase().includes(venueName.toLowerCase())
    );

    const lastAlertTime = lastProximityAlert.current[venueName] || 0;
    const isSpam = now - lastAlertTime < 600000;

    if (hasTicketForVenue && !isSpam) {
      if (distance < 500 && distance >= 100) {
        lastProximityAlert.current[venueName] = now;
        notificationService.triggerLocalNotification(
          '¡Estás cerca del recinto!',
          `Estás a ${distance} metros de ${venueName}. Prepárate para ingresar a tu evento.`,
          { venueName, distance }
        );
      } else if (distance < 100) {
        lastProximityAlert.current[venueName] = now;
        notificationService.triggerLocalNotification(
          '¡Acceso de boleto sugerido!',
          `Estás en la entrada de ${venueName}. Haz el gesto de levantar la muñeca para abrir tu boleto QR.`,
          { venueName, distance }
        );
      }
    }
  }, [closest, activeTickets]);

  const handleFallEmergency = async () => {
    notificationService.triggerLocalNotification(
      '⚠️ ¡Caída Detectada!',
      'Se ha detectado un impacto fuerte. Reportando incidente al staff de seguridad.',
      { latitude: coords.latitude, longitude: coords.longitude }
    );

    let userName = 'Usuario Laika Club';
    let userEmail = 'cliente@laikaclub.com';
    let deviceId = 'LAIKA-WATCH-01';

    try {
      const userStr = await AsyncStorage.getItem('@laika_auth_user');
      if (userStr) {
        const userObj = JSON.parse(userStr);
        userName = userObj.name || userName;
        userEmail = userObj.email || userEmail;
      }

      const savedDevice = await AsyncStorage.getItem('@laika_wearable_device_id');
      if (savedDevice) {
        deviceId = savedDevice;
      }
    } catch (e) {}

    websocketService.send('fall_detected', {
      device_id: deviceId,
      user_name: userName,
      user_email: userEmail,
      latitude: coords.latitude,
      longitude: coords.longitude,
      closest_venue: closest ? closest.venueName : 'Desconocido',
      timestamp: new Date().toISOString(),
    });
  };

  return {
    isWristRaised,
    isFallDetected,
    gestureType,
    coords,
    closest,
    distances,
    simulateWristRaise,
    simulateFall,
    simulateLocation,
    resetToRealLocation,
    hasActiveTickets: activeTickets.length > 0,
  };
}

export default useWearableGestures;

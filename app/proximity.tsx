import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import useGeolocation from '../src/hooks/useGeolocation';
import usuarioService from '../src/services/usuario.service';
import emailService from '../src/services/email.service';
import { FONT_SIZES } from '../src/styles/theme';
import { useTheme } from '../src/context/ThemeContext';

export default function ProximityScreen() {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const router = useRouter();

  function SkeletonGps() {
    return (
      <View style={s.skelWrap}>
        <View style={s.skelCircle} />
        <View style={s.skelLineWide} />
        <View style={s.skelLineMid} />
        <View style={s.skelBtn} />
        <View style={s.skelLineNarrow} />
      </View>
    );
  }
  const { coords, closest, loading } = useGeolocation();
  const [alerted, setAlerted] = useState(false);
  const [nearbyEvent, setNearbyEvent] = useState<string | null>(null);
  const [showSkel, setShowSkel] = useState(true);
  const sweepAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!loading) {
      setTimeout(() => {
        setShowSkel(false);
        sweepAnim.setValue(0);
        Animated.timing(sweepAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
      }, 3000);
    }
  }, [loading]);

  useEffect(() => {
    if (!closest || closest.distance > 500 || alerted) return;
    (async () => {
      const tickets = await usuarioService.getMyTickets();
      const match = tickets.find(t => t.venue_name?.toLowerCase().includes(closest.venueName.toLowerCase()));
      if (match) {
        setNearbyEvent(match.event_title);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        emailService.sendProximityAlert({ eventTitle: match.event_title, venueName: closest.venueName, distance: `${closest.distance}m` });
        setAlerted(true);
      }
    })();
  }, [closest, alerted]);

  const openMaps = () => {
    if (!closest) return;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${closest.latitude},${closest.longitude}`);
  };

  if (showSkel) {
    return (
      <View style={s.container}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <SkeletonGps />
      </View>
    );
  }

  return (
    <View style={s.container}>
      <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
        <Text style={s.backArrow}>←</Text>
      </TouchableOpacity>
      <Animated.View style={{ alignItems: 'center', opacity: sweepAnim, transform: [{ translateX: sweepAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }}>
        {closest ? (
          <>
            <Text style={s.venueName}>{closest.venueName}</Text>
            <View style={s.ring}>
              <Text style={s.distNum}>{closest.distance}</Text>
              <Text style={s.distUnit}>metros</Text>
            </View>
            {closest.distance < 500 && (
              <View style={s.badge}><Text style={s.badgeText}>¡Cerca!</Text></View>
            )}
            {nearbyEvent && <Text style={s.eventText}>Tu boleto: {nearbyEvent}</Text>}
            <TouchableOpacity style={s.mapsBtn} onPress={openMaps}>
              <Text style={s.mapsBtnText}>Abrir Maps</Text>
            </TouchableOpacity>
            <Text style={s.coords}>{coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}</Text>
          </>
        ) : (
          <Text style={{ color: colors.textMuted }}>Buscando ubicación...</Text>
        )}
      </Animated.View>
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center', padding: 16 },
  backBtn: { position: 'absolute', top: 12, left: 16, width: 28, height: 28, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  backArrow: { color: c.textPrimary, fontSize: 20, lineHeight: 22 },
  skelWrap: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  skelCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: c.skel, marginBottom: 8 },
  skelLineWide: { height: 8, width: 120, backgroundColor: c.skel, borderRadius: 2 },
  skelLineMid: { height: 6, width: 80, backgroundColor: c.skel, borderRadius: 2 },
  skelBtn: { height: 28, width: 100, backgroundColor: c.skel, borderRadius: 14, marginTop: 6 },
  skelLineNarrow: { height: 5, width: 60, backgroundColor: c.skel, borderRadius: 2 },
  center: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' },
  venueName: { color: c.textPrimary, fontSize: FONT_SIZES.sm, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  ring: { width: 110, height: 110, borderRadius: 55, backgroundColor: c.surface, borderColor: c.border, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  distNum: { color: c.textPrimary, fontSize: FONT_SIZES.xl, fontWeight: '200' },
  distUnit: { color: c.textMuted, fontSize: FONT_SIZES.xxs },
  badge: { backgroundColor: c.success, borderRadius: 12, paddingVertical: 4, paddingHorizontal: 14, marginBottom: 8 },
  badgeText: { color: c.white, fontSize: FONT_SIZES.xs, fontWeight: 'bold' },
  eventText: { color: c.textSecondary, fontSize: FONT_SIZES.xs, textAlign: 'center', marginBottom: 8 },
  mapsBtn: { backgroundColor: c.black, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 20, marginTop: 8 },
  mapsBtnText: { color: c.white, fontSize: FONT_SIZES.sm, fontWeight: 'bold' },
  coords: { color: c.textMuted, fontSize: FONT_SIZES.xxs, marginTop: 8 },
});

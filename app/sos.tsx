import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import wearableService from '../src/services/wearable.service';
import notificationService from '../src/services/notification.service';
import { useRouter } from 'expo-router';
import { FONT_SIZES } from '../src/styles/theme';
import { useTheme } from '../src/context/ThemeContext';

export default function SosScreen() {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const router = useRouter();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const timerRef = useRef<any>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => {
      const pos = await wearableService.getCurrentPosition();
      if (pos) setCoords({ lat: pos.latitude, lng: pos.longitude });
    })();
  }, []);

  useEffect(() => {
    const anim = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.8, duration: 800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 0, useNativeDriver: true }),
    ]));
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown > 0) {
      timerRef.current = setTimeout(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); setCountdown(p => p! - 1); }, 1000);
    } else { sendSOS(); setCountdown(null); }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [countdown]);

  const startSOS = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); setCountdown(5); };
  const cancelSOS = () => { clearTimeout(timerRef.current); setCountdown(null); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); Alert.alert('SOS Cancelado'); };
  const sendSOS = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    notificationService.triggerLocalNotification('🚨 SOS ENVIADO', `Alerta enviada desde ${coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : 'ubicación desconocida'}`);
    Alert.alert('¡SOS Enviado!', coords ? `Ubicación: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : 'Personal notificado');
  };

  return (
    <View style={s.container}>
      <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
        <Text style={s.backArrow}>←</Text>
      </TouchableOpacity>
      {countdown !== null ? (
        <View style={s.countdownBox}>
          <Text style={s.sendingText}>ENVIANDO SOS</Text>
          <Text style={s.countNum}>{countdown}</Text>
          <TouchableOpacity style={s.cancelBtn} onPress={cancelSOS}><Text style={s.cancelText}>Cancelar</Text></TouchableOpacity>
        </View>
      ) : (
        <View style={s.sosBox}>
          <Text style={s.sosTitle}>BOTÓN DE PÁNICO</Text>
          <View style={s.ringWrap}>
            <Animated.View style={[s.pulseRing, { transform: [{ scale: pulse }] }]} />
            <TouchableOpacity style={s.sosBtn} onPress={startSOS}>
              <Text style={s.sosBtnLabel}>SOS</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.hint}>Presiona para enviar alerta</Text>
          {coords && <Text style={s.coordsText}>{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</Text>}
        </View>
      )}
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' },
  backBtn: { position: 'absolute', top: 12, left: 16, width: 28, height: 28, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  backArrow: { color: c.textPrimary, fontSize: 20, lineHeight: 22 },
  countdownBox: { alignItems: 'center', gap: 8 },
  sendingText: { color: c.sos, fontSize: FONT_SIZES.sm, fontWeight: 'bold', letterSpacing: 1 },
  countNum: { color: c.textPrimary, fontSize: 56, fontWeight: '200' },
  cancelBtn: { backgroundColor: c.surfaceAlt, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 24, marginTop: 8 },
  cancelText: { color: c.textPrimary, fontSize: FONT_SIZES.sm, fontWeight: 'bold' },
  sosBox: { alignItems: 'center', gap: 12 },
  sosTitle: { color: c.sos, fontSize: FONT_SIZES.xs, fontWeight: 'bold', letterSpacing: 1 },
  ringWrap: { width: 130, height: 130, justifyContent: 'center', alignItems: 'center' },
  pulseRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(239,68,68,0.15)' },
  sosBtn: { width: 120, height: 120, borderRadius: 60, backgroundColor: c.sos, justifyContent: 'center', alignItems: 'center', shadowColor: c.sos, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  sosBtnLabel: { color: c.white, fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  hint: { color: c.textMuted, fontSize: FONT_SIZES.xxs, textAlign: 'center' },
  coordsText: { color: c.textMuted, fontSize: FONT_SIZES.xxs },
});

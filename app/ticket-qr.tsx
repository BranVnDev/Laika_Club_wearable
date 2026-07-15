import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { FONT_SIZES } from '../src/styles/theme';
import { useTheme } from '../src/context/ThemeContext';

export default function TicketQRScreen() {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const router = useRouter();
  const { code, event, seat } = useLocalSearchParams<{ code: string; event: string; seat: string }>();
  const [revealed, setRevealed] = useState(false);
  const payload = JSON.stringify({ c: code });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(payload)}`;

  return (
    <View style={s.container}>
      <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
        <Text style={s.backArrow}>←</Text>
      </TouchableOpacity>
      {!revealed ? (
        <TouchableOpacity style={s.revealArea} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setRevealed(true); }}>
          <Text style={s.lockIcon}>🔒</Text>
          <Text style={s.lockText}>Toca para mostrar QR</Text>
        </TouchableOpacity>
      ) : (
        <>
          <Text style={s.eventTitle} numberOfLines={1}>{event}</Text>
          <View style={s.qrBox}>
            <Image source={{ uri: qrUrl }} style={s.qrImage} />
          </View>
          <Text style={s.code}>{code}</Text>
          <Text style={s.seatText}>{seat}</Text>
        </>
      )}
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center', padding: 24, paddingTop: 60 },
  backBtn: { position: 'absolute', top: 50, left: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  backArrow: { color: c.textPrimary, fontSize: 16, lineHeight: 18 },
  revealArea: { alignItems: 'center', gap: 6 },
  lockIcon: { fontSize: 28 },
  lockText: { color: c.textSecondary, fontSize: FONT_SIZES.xs },
  eventTitle: { color: c.textPrimary, fontSize: FONT_SIZES.xs, fontWeight: 'bold', marginBottom: 3 },
  qrBox: { width: 100, height: 100, backgroundColor: c.white, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 4, borderColor: c.border, borderWidth: 1 },
  qrImage: { width: 90, height: 90 },
  code: { color: c.textSecondary, fontSize: FONT_SIZES.xxs, fontWeight: 'bold', letterSpacing: 0.5 },
  seatText: { color: c.textPrimary, fontSize: FONT_SIZES.xs, fontWeight: '600', marginTop: 1 },
});

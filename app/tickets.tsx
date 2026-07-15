import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, RefreshControl, Animated, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { FONT_SIZES } from '../src/styles/theme';
import { useTheme } from '../src/context/ThemeContext';
import usuarioService, { Ticket } from '../src/services/usuario.service';

export default function TicketsScreen() {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const router = useRouter();

  function SkeletonCard() {
    return (
      <View style={s.skelCard}>
        <View style={s.skelLineWide} />
        <View style={s.skelLineMid} />
        <View style={s.skelLineNarrow} />
      </View>
    );
  }
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSkel, setShowSkel] = useState(true);
  const sweepAnim = useRef(new Animated.Value(0)).current;

  const reveal = () => {
    setShowSkel(false);
    sweepAnim.setValue(0);
    Animated.timing(sweepAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  useFocusEffect(useCallback(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setShowSkel(true);
      sweepAnim.setValue(0);
      const data = await usuarioService.getMyTickets();
      if (active) {
        setTickets(data);
        setLoading(false);
        setTimeout(reveal, 3000);
      }
    })();
    return () => { active = false; };
  }, []));

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Mis Boletos</Text>
        <View style={{ width: 28 }} />
      </View>
      {showSkel ? (
        <View style={s.skelWrap}>
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : tickets.length === 0 ? (
        <Animated.View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', opacity: sweepAnim }}>
          <Text style={{ color: colors.textMuted }}>Sin boletos activos</Text>
        </Animated.View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={t => t.id}
          contentContainerStyle={{ paddingBottom: 10 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {}} colors={[colors.black]} />}
          renderItem={({ item, index }) => (
            <Animated.View style={{ opacity: sweepAnim, transform: [{ translateX: sweepAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }}>
              <TouchableOpacity style={s.card} onPress={() => router.push({ pathname: '/ticket-qr', params: { ticketId: item.id, code: item.ticket_code, event: item.event_title, seat: item.seat_label, venue: item.venue_name, date: item.date, time: item.time } })}>
                {item.event_image ? (
                  <Image source={{ uri: item.event_image }} style={s.cardBg} />
                ) : null}
                <View style={s.cardOverlay}>
                  <Text style={s.eventName} numberOfLines={1}>{item.event_title}</Text>
                  <Text style={s.venueName} numberOfLines={1}>{item.venue_name}</Text>
                  <Text style={s.seat}>{item.seat_label} · {item.date}</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background, padding: 14, paddingTop: 60 },
  center: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  backBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  backArrow: { color: c.textPrimary, fontSize: 16, lineHeight: 18 },
  title: { color: c.textPrimary, fontSize: FONT_SIZES.xs, fontWeight: 'bold', textAlign: 'center' },
  skelWrap: { paddingHorizontal: 6, gap: 5 },
  skelCard: { backgroundColor: c.skel, borderRadius: 8, padding: 10, gap: 5 },
  skelLineWide: { height: 7, backgroundColor: c.skel, borderRadius: 2, width: '80%' },
  skelLineMid: { height: 5, backgroundColor: c.skel, borderRadius: 2, width: '55%' },
  skelLineNarrow: { height: 5, backgroundColor: c.skel, borderRadius: 2, width: '35%' },
  card: { borderRadius: 8, marginHorizontal: 4, marginBottom: 5, overflow: 'hidden', position: 'relative' },
  cardBg: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  cardOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', padding: 10 },
  eventName: { color: '#fff', fontSize: 8, fontWeight: 'bold' },
  venueName: { color: '#ccc', fontSize: 7, marginTop: 2 },
  seat: { color: '#ccc', fontSize: 7, marginTop: 2 },
});

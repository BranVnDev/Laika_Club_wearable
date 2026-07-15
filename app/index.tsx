import React, { useState, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, RefreshControl, Animated, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import useGeolocation from '../src/hooks/useGeolocation';
import usuarioService from '../src/services/usuario.service';
import { useTheme } from '../src/context/ThemeContext';
import type { Ticket } from '../src/services/usuario.service';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const router = useRouter();

  function SkeletonLine({ w }: { w: string }) {
    return <View style={[s.skelLine, { width: w as any }]} />;
  }
  const { user } = useAuth();
  const { closest } = useGeolocation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [showSkel, setShowSkel] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const sweepAnim = useRef(new Animated.Value(0)).current;

  const reveal = () => {
    setShowSkel(false);
    sweepAnim.setValue(0);
    Animated.timing(sweepAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  useFocusEffect(useCallback(() => {
    let active = true;
    (async () => {
      setShowSkel(true);
      sweepAnim.setValue(0);
      const data = await usuarioService.getMyTickets();
      if (active) {
        setTickets(data.filter(t => t.status === 'valid'));
        setTimeout(reveal, 3000);
      }
    })();
    return () => { active = false; };
  }, []));

  const validCount = tickets.length;
  const nextTicket = tickets[0] || null;

  if (showSkel) {
    return (
      <View style={s.container}>
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <View style={s.skelGroup}>
            <SkeletonLine w="40%" />
            <View style={s.skelCard} />
            <View style={[s.skelRow, { marginTop: 6 }]}>
              <View style={s.skelStat} />
              <View style={s.skelStat} />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {}} colors={[colors.black]} />}
      >
        <Animated.View style={{ opacity: sweepAnim, transform: [{ translateX: sweepAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }}>
          {user && <Text style={s.welcome}>Hola, {user.name?.split(' ')[0]}</Text>}

          {nextTicket ? (
            <TouchableOpacity style={s.ticketCard} onPress={() => router.push('/tickets')}>
              {nextTicket.event_image ? (
                <Image source={{ uri: nextTicket.event_image }} style={s.ticketBg} />
              ) : null}
              <View style={s.ticketOverlay}>
                <Text style={s.ticketLabel}>PRÓXIMO EVENTO</Text>
                <Text style={s.ticketTitle} numberOfLines={1}>{nextTicket.event_title}</Text>
                <Text style={s.ticketMeta}>{nextTicket.date} · {nextTicket.time}</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={s.emptyCard}>
              <Text style={s.emptyText}>Sin boletos activos</Text>
            </View>
          )}

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <Text style={s.statNum}>{validCount}</Text>
              <Text style={s.statLabel}>Boletos</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>{closest ? `${closest.distance}m` : '---'}</Text>
              <Text style={s.statLabel}>Recinto</Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: 60, paddingHorizontal: 14, paddingBottom: 48 },
  welcome: { color: c.textPrimary, fontSize: 8, fontWeight: 'bold', marginBottom: 6 },
  ticketCard: { borderRadius: 8, marginBottom: 5, marginHorizontal: 10, overflow: 'hidden', position: 'relative' },
  ticketBg: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  ticketOverlay: { backgroundColor: 'rgba(0,0,0,0.55)', padding: 8 },
  ticketLabel: { color: '#ccc', fontSize: 6, letterSpacing: 0.5 },
  ticketTitle: { color: '#fff', fontSize: 8, fontWeight: 'bold', marginTop: 2 },
  ticketMeta: { color: '#ccc', fontSize: 7, marginTop: 2 },
  emptyCard: { backgroundColor: c.surface, borderRadius: 6, borderColor: c.border, borderWidth: 1, padding: 5, marginBottom: 5, marginHorizontal: 10, alignItems: 'center' },
  emptyText: { color: c.textMuted, fontSize: 6.5 },
  statsRow: { flexDirection: 'row', gap: 5, marginHorizontal: 10 },
  statCard: { flex: 1, backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 6, padding: 4, alignItems: 'center' },
  statNum: { color: c.textPrimary, fontSize: 10, fontWeight: 'bold' },
  statLabel: { color: c.textMuted, fontSize: 5.5, marginTop: 1 },
  skelGroup: { gap: 6 },
  skelLine: { height: 8, backgroundColor: c.skel, borderRadius: 2 },
  skelCard: { height: 48, backgroundColor: c.skel, borderRadius: 6 },
  skelRow: { flexDirection: 'row', gap: 5 },
  skelStat: { flex: 1, height: 28, backgroundColor: c.skel, borderRadius: 6 },
});

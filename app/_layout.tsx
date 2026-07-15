import { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Modal, FlatList, useWindowDimensions, TextInput, Alert } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { COLORS } from '../src/styles/theme';
import notificationService from '../src/services/notification.service';

interface NotifItem {
  id: string;
  title: string;
  body: string;
  time: string;
}

interface NavItem {
  key: string;
  icon: string;
  label: string;
  route: string;
}

const mainTabs: NavItem[] = [
  { key: 'home', icon: 'home', label: 'Inicio', route: '/' },
  { key: 'boletos', icon: 'ticket', label: 'Boletos', route: '/tickets' },
  { key: 'gps', icon: 'location', label: 'GPS', route: '/proximity' },
];

function useCurvedNav(items: NavItem[]) {
  const { width, height } = useWindowDimensions();
  return useMemo(() => {
    const btnW = 30;
    const btnH = 22;
    const count = items.length;
    const totalW = count * btnW + (count - 1) * 3;
    const startX = (width - totalW) / 2;
    const btnY = height - 46;
    return items.map((item, i) => {
      const x = startX + i * (btnW + 3);
      return {
        ...item,
        x,
        y: btnY,
        btnW,
        btnH,
      };
    });
  }, [width, height]);
}

function LayoutContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isLoggedIn } = useAuth();
  const { colors, isDark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const hideNav = pathname === '/login' || pathname === '/ticket-qr';
  const navItems = useCurvedNav([...mainTabs, { key: 'more', icon: 'ellipsis-horizontal', label: 'Más', route: '' }]);

  const moreOptions = [
    { key: 'sos', icon: 'warning', label: 'SOS', route: '/sos', color: '#EF4444' },
    { key: 'settings', icon: 'settings', label: 'Ajustes', route: '/settings', color: colors.white },
    { key: 'profile', icon: 'person', label: 'Perfil', route: '', color: colors.white },
  ];

  useEffect(() => {
    const unsub = notificationService.subscribe((title, body, data) => {
      setNotifications(prev => [{
        id: Date.now().toString(),
        title,
        body,
        time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      }, ...prev]);
    });
    return () => { unsub(); };
  }, []);

  const handleSaveName = async () => {
    if (!profileName.trim()) { Alert.alert('Error', 'El nombre no puede estar vacío'); return; }
    try {
      const { usuarioService } = require('../src/services/usuario.service');
      await usuarioService.updateProfile({ name: profileName });
      Alert.alert('Listo', 'Nombre actualizado');
    } catch { Alert.alert('Error', 'No se pudo guardar'); }
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
          <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="tickets" options={{ animation: 'fade' }} />
            <Stack.Screen name="ticket-qr" />
            <Stack.Screen name="proximity" />
            <Stack.Screen name="sos" />
            <Stack.Screen name="settings" />
          </Stack>

          {!hideNav && (
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
              <View style={[s.topBar, { backgroundColor: colors.background }]}>
                <View style={s.brandCenter}>
                  <Image
                    source={require('../assets/laika-club-logo.png')}
                    style={s.logo}
                    resizeMode="contain"
                  />
                  <Text style={[s.brandText, { color: colors.textPrimary }]}>Laika Club</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[s.notifBtn, { backgroundColor: isDark ? '#fff' : '#000' }]}
                onPress={() => { setNotifOpen(true); setNotifLoading(true); setTimeout(() => setNotifLoading(false), 2500); }}
              >
                <Ionicons name="notifications" size={9} color={isDark ? '#000' : '#fff'} />
              </TouchableOpacity>

              {navItems.map((tab) => {
                const active = tab.key !== 'more' && pathname === tab.route;
                const isMore = tab.key === 'more';
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[s.curveBtn, active && s.curveBtnActive, {
                      left: tab.x,
                      top: tab.y,
                      width: tab.btnW,
                      height: tab.btnH,
                    }]}
                    onPress={() => isMore ? setMenuOpen(true) : router.push(tab.route as any)}
                  >
                    <Ionicons name={tab.icon as any} size={7} color={active ? COLORS.black : COLORS.white} />
                    <Text style={[s.pillLabel, active && s.pillLabelActive]}>{tab.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {menuOpen && (
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setMenuOpen(false)}>
              <View style={[s.miniMenu, { left: navItems[3]?.x ?? 0, top: (navItems[3]?.y ?? 0) - 70 }]}>
                {moreOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.key}
                    style={s.miniItem}
                    onPress={() => { setMenuOpen(false); opt.key === 'profile' ? setProfileOpen(true) : router.push(opt.route as any); }}
                  >
                    <Ionicons name={opt.icon as any} size={10} color={opt.color} />
                    <Text style={[s.miniLabel, opt.key === 'sos' && { color: opt.color }]}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          )}

            <Modal visible={notifOpen} transparent animationType="fade" onRequestClose={() => setNotifOpen(false)} onShow={() => {
              if (notifications.length === 0) {
                setTimeout(() => {
                  const demo = { id: Date.now().toString(), title: 'Bienvenido', body: 'Notificaciones en tiempo real', time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) };
                  setNotifications(prev => [demo, ...prev]);
                }, 3000);
              }
            }}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setNotifOpen(false)}>
              <View style={[s.notifCircle, { backgroundColor: isDark ? '#111827' : '#FFFFFF' }]}>
                <View style={s.notifCircleHeader}>
                  <Text style={[s.notifCircleTitle, { color: isDark ? '#fff' : '#000' }]}>Notificaciones</Text>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <TouchableOpacity onPress={() => {
                      const demo = { id: Date.now().toString(), title: 'Evento Cerca', body: 'Estás a 150m del recinto', time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) };
                      setNotifications(prev => [demo, ...prev]);
                    }}>
                      <Text style={s.notifClearText}>Simular</Text>
                    </TouchableOpacity>
                    {notifications.length > 0 && (
                      <TouchableOpacity onPress={() => setNotifications([])}>
                        <Text style={[s.notifClearText, { color: '#EF4444' }]}>Limpiar</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                {notifLoading ? (
                  <View style={s.notifSkelWrap}>
                    <View style={s.notifSkelRow}>
                      <View style={[s.notifSkelDot, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      <View>
                        <View style={[s.notifSkelLineWide, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                        <View style={[s.notifSkelLineMid, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      </View>
                    </View>
                    <View style={s.notifSkelRow}>
                      <View style={[s.notifSkelDot, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      <View>
                        <View style={[s.notifSkelLineWide, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                        <View style={[s.notifSkelLineMid, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      </View>
                    </View>
                    <View style={s.notifSkelRow}>
                      <View style={[s.notifSkelDot, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      <View>
                        <View style={[s.notifSkelLineWide, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                        <View style={[s.notifSkelLineMid, { backgroundColor: isDark ? '#343434' : '#E5E7EB' }]} />
                      </View>
                    </View>
                  </View>
                ) : notifications.length === 0 ? (
                  <View style={s.notifEmpty}>
                    <Ionicons name="notifications-off-outline" size={16} color={isDark ? '#fff' : '#000'} />
                    <Text style={[s.notifEmptyText, { color: isDark ? '#aaa' : '#A3A3A3' }]}>Sin alertas</Text>
                  </View>
                ) : (
                  <FlatList
                    data={notifications}
                    keyExtractor={n => n.id}
                    style={s.notifList}
                    contentContainerStyle={{ paddingBottom: 4 }}
                    renderItem={({ item }) => (
                      <View style={[s.notifCard, { backgroundColor: isDark ? '#1A1A1A' : '#F3F4F6' }]}>
                        <View style={s.notifCardHeader}>
                          <Text style={[s.notifCardTitle, { color: isDark ? '#fff' : '#000' }]} numberOfLines={1}>{item.title}</Text>
                          <Text style={s.notifCardTime}>{item.time}</Text>
                        </View>
                        <Text style={[s.notifCardBody, { color: isDark ? '#aaa' : '#374151' }]} numberOfLines={1}>{item.body}</Text>
                      </View>
                    )}
                  />
                )}
              </View>
            </TouchableOpacity>
          </Modal>

          <Modal visible={profileOpen} transparent animationType="fade" onRequestClose={() => setProfileOpen(false)}>
            <TouchableOpacity style={s.notifOverlay} activeOpacity={1} onPress={() => setProfileOpen(false)}>
              <View style={[s.profileBox, { backgroundColor: colors.surface }]}>
                <Text style={[s.profileTitle, { color: colors.textPrimary }]}>Perfil</Text>
                {isLoggedIn ? (
                  <>
                    <TextInput
                      style={[s.profileInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.background }]}
                      value={profileName}
                      onChangeText={setProfileName}
                      placeholder="Nombre"
                      placeholderTextColor={colors.textMuted}
                    />
                    <Text style={[s.profileEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
                    <View style={s.profileActions}>
                      <TouchableOpacity style={s.profileBtn} onPress={handleSaveName}>
                        <Text style={s.profileBtnText}>Guardar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={s.profileBtnLogout} onPress={handleLogout}>
                        <Text style={s.profileBtnText}>Cerrar Sesión</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <TouchableOpacity style={s.profileBtn} onPress={() => { setProfileOpen(false); router.push('/login'); }}>
                    <Text style={s.profileBtnText}>Iniciar Sesión</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          </Modal>

          <StatusBar style={isDark ? 'light' : 'dark'} />
        </View>
      );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LayoutContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

const s = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 28,
    paddingHorizontal: 10,
    paddingBottom: 2,
    zIndex: 100,
  },
  brandCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logo: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  brandText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  notifBtn: {
    position: 'absolute',
    top: 30,
    right: 46,
    width: 18,
    height: 14,
    borderRadius: 3,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  curveBtn: {
    position: 'absolute',
    backgroundColor: COLORS.black,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  curveBtnActive: {
    backgroundColor: COLORS.white,
  },
  pillLabel: {
    color: COLORS.white,
    fontSize: 5.5,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  pillLabelActive: {
    color: COLORS.black,
  },
  miniMenu: {
    position: 'absolute',
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    minWidth: 72,
    gap: 4,
    zIndex: 200,
  },
  miniItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  miniLabel: {
    color: COLORS.white,
    fontSize: 7,
    fontWeight: 'bold',
  },
  notifOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifCircle: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 140,
    maxHeight: 160,
    borderRadius: 10,
    backgroundColor: '#111827',
    padding: 10,
    paddingTop: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  notifCircleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notifCircleTitle: {
    color: COLORS.black,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  notifClearText: {
    color: COLORS.accent,
    fontSize: 7,
    fontWeight: 'bold',
  },
  notifSkelWrap: { gap: 6, paddingHorizontal: 6, marginTop: 6 },
  notifSkelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  notifSkelDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#E5E7EB' },
  notifSkelLineWide: { height: 7, width: 110, backgroundColor: '#E5E7EB', borderRadius: 2, marginBottom: 3 },
  notifSkelLineMid: { height: 5, width: 80, backgroundColor: '#E5E7EB', borderRadius: 2 },
  notifEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  notifEmptyText: {
    color: COLORS.textMuted,
    fontSize: 8,
  },
  notifList: {
    flex: 1,
  },
  notifCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    padding: 5,
    marginBottom: 3,
    marginHorizontal: 2,
  },
  notifCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifCardTitle: {
    color: COLORS.black,
    fontSize: 7,
    fontWeight: 'bold',
    maxWidth: '70%',
  },
  notifCardTime: {
    color: COLORS.textMuted,
    fontSize: 5.5,
  },
  notifCardBody: {
    color: '#374151',
    fontSize: 6,
    marginTop: 1,
  },
  profileBox: {
    width: 170,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  profileTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    fontSize: 9,
    textAlign: 'center',
  },
  profileEmail: {
    fontSize: 7,
  },
  profileActions: {
    width: '100%',
    gap: 6,
  },
  profileBtn: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  profileBtnLogout: {
    backgroundColor: '#EF4444',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  profileBtnText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '600',
  },
});

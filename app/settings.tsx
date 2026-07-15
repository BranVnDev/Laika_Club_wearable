import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter } from 'expo-router';
import { FONT_SIZES } from '../src/styles/theme';

export default function SettingsScreen() {
  const { user, logout, isLoggedIn } = useAuth();
  const { colors, isDark, toggleDark } = useTheme();
  const router = useRouter();

  const s = makeStyles(colors);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Ajustes</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={s.row}>
        <Text style={s.label}>Cuenta</Text>
        <Text style={s.value} numberOfLines={1}>{user?.email || 'No iniciada'}</Text>
      </View>

      <View style={s.row}>
        <Text style={s.label}>Modo Oscuro</Text>
        <Switch value={isDark} onValueChange={toggleDark} trackColor={{ false: '#ccc', true: '#555' }} thumbColor={isDark ? '#fff' : '#000'} />
      </View>

      <View style={s.row}>
        <Text style={s.label}>Versión</Text>
        <Text style={s.value}>1.0.0</Text>
      </View>

      {isLoggedIn ? (
        <TouchableOpacity style={s.logoutBtn} onPress={async () => { await logout(); router.replace('/'); }}>
          <Text style={s.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={s.loginBtn} onPress={() => router.push('/login')}>
          <Text style={s.loginBtnText}>Iniciar Sesión</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const makeStyles = (c: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: c.background, padding: 16, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  backBtn: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  backArrow: { color: c.textPrimary, fontSize: 14, lineHeight: 16 },
  title: { color: c.textPrimary, fontSize: 9, fontWeight: 'bold', textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 8, padding: 8, marginBottom: 4 },
  label: { color: c.textSecondary, fontSize: 7 },
  value: { color: c.textPrimary, fontSize: 7, fontWeight: 'bold', maxWidth: '60%' },
  logoutBtn: { backgroundColor: c.error, borderRadius: 8, padding: 8, alignItems: 'center', marginTop: 10 },
  logoutText: { color: c.white, fontSize: 8, fontWeight: 'bold' },
  loginBtn: { backgroundColor: c.black, borderRadius: 8, padding: 8, alignItems: 'center', marginTop: 10 },
  loginBtnText: { color: c.white, fontSize: 8, fontWeight: 'bold' },
});

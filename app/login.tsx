import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { COLORS } from '../src/styles/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Campos incompletos', 'Completa todos los campos para iniciar sesión.');
      return;
    }
    setLoading(true);
    try {
      if (await login(email, password)) router.replace('/');
      else Alert.alert('Credenciales incorrectas', 'El email o la contraseña no son válidos.');
    } catch {
      Alert.alert('Error de conexión', 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={s.backText}>ATRÁS</Text>
        </TouchableOpacity>

        <Text style={s.logo}>LAIKA Club</Text>
        <Text style={s.subtitle}>Inicia sesión en tu cuenta</Text>

        <TextInput
          style={s.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <View style={s.pwWrap}>
          <TextInput
            style={s.pwInput}
            placeholder="Contraseña"
            placeholderTextColor="#888"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
            <Text style={s.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={s.btnText}>Iniciar Sesión</Text>
          )}
        </TouchableOpacity>

        <View style={s.divider}>
          <View style={s.dividerLine} />
          <Text style={s.dividerText}>O continúa con</Text>
          <View style={s.dividerLine} />
        </View>

        <TouchableOpacity style={s.googleBtn} onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}>
          <Text style={s.googleIcon}>G</Text>
          <Text style={s.googleText}>Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.registerBtn} onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}>
          <Text style={s.registerText}>
            ¿No tienes cuenta? <Text style={s.registerBold}>Regístrate</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 36 },
  backBtn: {
    position: 'absolute', top: 32, left: 8, zIndex: 10,
    flexDirection: 'row', alignItems: 'center', gap: 2,
    paddingHorizontal: 5, paddingVertical: 2,
    borderRadius: 4, backgroundColor: '#000',
  },
  backText: { color: '#fff', fontSize: 5, fontWeight: '600' },
  logo: { fontSize: 12, fontWeight: '900', color: '#000', textAlign: 'center', letterSpacing: 1, marginBottom: 1 },
  subtitle: { fontSize: 6, color: '#333', textAlign: 'center', marginBottom: 16 },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8,
    padding: 6, fontSize: 7, color: '#000', marginBottom: 8, textAlign: 'center',
  },
  pwWrap: { width: '100%', position: 'relative', marginBottom: 8 },
  pwInput: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8,
    padding: 6, fontSize: 7, color: '#000', textAlign: 'center', paddingRight: 28,
  },
  eyeBtn: { position: 'absolute', right: 8, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  eyeText: { fontSize: 8 },
  btn: {
    backgroundColor: '#000', borderRadius: 8, padding: 8, alignItems: 'center', marginTop: 2,
  },
  btnText: { color: '#fff', fontSize: 7, fontWeight: '600' },
  divider: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 10,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e0e0e0' },
  dividerText: { color: '#888', fontSize: 5, marginHorizontal: 6 },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8, padding: 6, gap: 4,
    marginBottom: 10,
  },
  googleIcon: { fontSize: 10, fontWeight: 'bold', color: '#4285F4' },
  googleText: { color: '#000', fontSize: 6, fontWeight: '600' },
  registerBtn: { alignItems: 'center' },
  registerText: { color: '#333', fontSize: 5 },
  registerBold: { color: '#000', fontWeight: '700' },
});

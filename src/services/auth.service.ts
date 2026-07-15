import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: number;
  email: string;
  name?: string;
  avatar?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<{ access_token: string; user: UserProfile } | null> {
    const regStr = await AsyncStorage.getItem('@laika_registered_users');
    if (regStr) {
      const users = JSON.parse(regStr);
      const found = users.find((u: any) => u.email === email.toLowerCase().trim() && u.password === password);
      if (found) {
        return {
          access_token: `watch_jwt_${Date.now()}`,
          user: { id: found.id, email: found.email, name: found.name, avatar: found.avatar },
        };
      }
    }
    const storedUser = await AsyncStorage.getItem('@laika_auth_user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.email === email.toLowerCase().trim()) {
        return {
          access_token: await AsyncStorage.getItem('@laika_auth_token') || `watch_jwt_${Date.now()}`,
          user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar },
        };
      }
    }
    return null;
  },

  async register(email: string, name: string, password: string): Promise<UserProfile> {
    const regStr = await AsyncStorage.getItem('@laika_registered_users');
    let users = regStr ? JSON.parse(regStr) : [];
    const emailLower = email.toLowerCase().trim();
    if (users.some((u: any) => u.email === emailLower)) throw new Error('Correo ya registrado.');
    const newUser = { id: Math.floor(Math.random() * 1000) + 100, email: emailLower, name: name.trim(), password, role: 'usuario', avatar: '' };
    users.push(newUser);
    await AsyncStorage.setItem('@laika_registered_users', JSON.stringify(users));
    return newUser;
  },

  async getSavedSession(): Promise<{ token: string; user: UserProfile } | null> {
    try {
      const token = await AsyncStorage.getItem('@laika_auth_token');
      const userStr = await AsyncStorage.getItem('@laika_auth_user');
      if (token && userStr) return { token, user: JSON.parse(userStr) };
    } catch {}
    return null;
  },
};

export default authService;

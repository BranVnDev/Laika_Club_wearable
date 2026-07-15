import { Platform } from 'react-native';

class NotificationService {
  private hasPermissions = false;
  private listeners: Set<(title: string, body: string, data: any) => void> = new Set();
  private Notifications: any = null;
  private initialized = false;

  private async ensureInit() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      this.Notifications = require('expo-notifications');
      this.Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    } catch {
      console.warn('[WatchNotification] expo-notifications not available in this environment');
    }
  }

  async requestPermissions(): Promise<boolean> {
    await this.ensureInit();
    if (!this.Notifications) return false;
    try {
      const { status } = await this.Notifications.requestPermissionsAsync();
      this.hasPermissions = status === 'granted';
      if (Platform.OS === 'android' && this.hasPermissions) {
        await this.Notifications.setNotificationChannelAsync('laika_watch', {
          name: 'Laika Watch Alerts',
          importance: this.Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF2353',
        });
      }
      return this.hasPermissions;
    } catch { return false; }
  }

  subscribe(listener: (title: string, body: string, data: any) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  async triggerLocalNotification(title: string, body: string, data: Record<string, any> = {}) {
    await this.ensureInit();
    if (!this.Notifications) return;
    if (!this.hasPermissions) await this.requestPermissions();
    try {
      await this.Notifications.scheduleNotificationAsync({
        content: { title, body, data, sound: true, priority: this.Notifications.AndroidNotificationPriority.HIGH },
        trigger: null,
      });
      this.listeners.forEach(cb => { try { cb(title, body, data); } catch {} });
    } catch (err) { console.warn('[WatchNotification] Error:', err); }
  }

  async cancelAll() {
    await this.ensureInit();
    if (!this.Notifications) return;
    try { await this.Notifications.cancelAllScheduledNotificationsAsync(); } catch {}
  }
}

const notificationService = new NotificationService();
export default notificationService;

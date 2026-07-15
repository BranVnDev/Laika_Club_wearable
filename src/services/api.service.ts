import AsyncStorage from '@react-native-async-storage/async-storage';

interface RequestOptions extends RequestInit {
  timeout?: number;
}

class ApiService {
  private baseUrl = 'http://10.0.2.2:8000';
  private isOfflineMode = false;

  setBaseUrl(url: string) { this.baseUrl = url; }
  getBaseUrl() { return this.baseUrl; }

  async request(endpoint: string, options: RequestOptions = {}): Promise<any> {
    const { timeout = 2000, headers, ...rest } = options;
    const url = `${this.baseUrl}${endpoint}`;
    const token = await AsyncStorage.getItem('@laika_auth_token');
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (token) defaultHeaders['Authorization'] = `Bearer ${token}`;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, { ...rest, headers: { ...defaultHeaders, ...headers }, signal: controller.signal });
      clearTimeout(id);
      this.isOfflineMode = false;
      const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok) throw new Error(data?.detail || data?.message || `HTTP ${res.status}`);
      return data;
    } catch (err: any) {
      clearTimeout(id);
      if (err.name === 'AbortError' || err.message?.includes('Network')) {
        this.isOfflineMode = true;
        throw new Error('offline');
      }
      throw err;
    }
  }

  async get(endpoint: string, opts?: RequestOptions) { return this.request(endpoint, { ...opts, method: 'GET' }); }
  async post(endpoint: string, body?: any, opts?: RequestOptions) { return this.request(endpoint, { ...opts, method: 'POST', body: body ? JSON.stringify(body) : undefined }); }
}

export const api = new ApiService();
export default api;

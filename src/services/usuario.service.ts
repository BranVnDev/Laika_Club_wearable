import AsyncStorage from '@react-native-async-storage/async-storage';
import emailService from './email.service';

export interface Ticket {
  id: string;
  event_id: string;
  event_title: string;
  venue_name: string;
  date: string;
  time: string;
  seat_label: string;
  price: number;
  ticket_code: string;
  purchased_at: string;
  status: 'valid' | 'used' | 'refunded';
  owner_email?: string;
  event_image?: string;
}

const STORAGE_KEY = '@laika_watch_tickets';

const loadTickets = async (): Promise<Ticket[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
};

const saveTickets = async (tickets: Ticket[]) => {
  try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)); } catch {}
};

const defaultTickets: Ticket[] = [
  {
    id: 'WT-1', event_id: '1', event_title: 'Duki - A.D.A. Tour 2026',
    venue_name: 'Estadio Laika Arena', date: '15/07/2026', time: '21:00',
    seat_label: 'A-12 (VIP)', price: 2250, ticket_code: 'TKT-VALID-123',
    purchased_at: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'valid',
    event_image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'WT-2', event_id: '7', event_title: 'Metallica - M72 World Tour',
    venue_name: 'Arena Ciudad de México', date: '18/10/2026', time: '20:00',
    seat_label: 'A-1 (VIP)', price: 2850, ticket_code: 'TKT-VALID-905171',
    purchased_at: new Date(Date.now() - 86400000).toISOString(), status: 'valid',
    event_image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80',
  },
];

class UsuarioService {
  async getMyTickets(): Promise<Ticket[]> {
    let tickets = await loadTickets();
    if (tickets.length === 0) {
      tickets = defaultTickets;
      await saveTickets(tickets);
    }
    return tickets.filter(t => t.status === 'valid');
  }
}

export const usuarioService = new UsuarioService();
export default usuarioService;

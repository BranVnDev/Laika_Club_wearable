import emailjs, { EmailJSResponseStatus } from '@emailjs/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CREDENTIALS = {
  SERVICE_ID: 'service_7wfkwqe',
  PUBLIC_KEY: 'ntj1kEeVzQp3u9q5P',
  TEMPLATES: {
    TICKET_PURCHASE: 'template_gt775om',
    EVENT_ALERT: 'template_event',
  },
};

class EmailService {
  private async getUserEmail(): Promise<string | null> {
    try {
      const userStr = await AsyncStorage.getItem('@laika_auth_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user.email || null;
      }
    } catch {}
    return null;
  }

  async sendTicketEmail(params: {
    eventTitle: string; venueName: string; date: string; time: string;
    seats: string[]; ticketCodes: string[]; totalPrice: number;
  }): Promise<boolean> {
    const email = await this.getUserEmail();
    if (!email) return false;
    try {
      emailjs.init({ publicKey: CREDENTIALS.PUBLIC_KEY });
      await emailjs.send(CREDENTIALS.SERVICE_ID, CREDENTIALS.TEMPLATES.TICKET_PURCHASE, {
        to_email: email, user_email: email,
        event_title: params.eventTitle, venue_name: params.venueName,
        event_date: params.date, event_time: params.time,
        seat_label: params.seats.join(', '), ticket_codes: params.ticketCodes.join(', '),
        total_price: `$${params.totalPrice.toFixed(2)} MXN`,
        subject: `Tus boletos para ${params.eventTitle} - Laika Club`,
      });
      return true;
    } catch { return false; }
  }

  async sendProximityAlert(params: {
    eventTitle: string; venueName: string; distance: string;
  }): Promise<boolean> {
    const email = await this.getUserEmail();
    if (!email) return false;
    try {
      emailjs.init({ publicKey: CREDENTIALS.PUBLIC_KEY });
      await emailjs.send(CREDENTIALS.SERVICE_ID, CREDENTIALS.TEMPLATES.EVENT_ALERT, {
        to_email: email, user_email: email,
        event_title: params.eventTitle, venue_name: params.venueName,
        distance: params.distance,
        subject: `¡Estás cerca! Accede a ${params.eventTitle}`,
      });
      return true;
    } catch { return false; }
  }
}

export const emailService = new EmailService();
export default emailService;

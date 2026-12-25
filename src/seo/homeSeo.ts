import type { FaqItem } from './types';

export const HOME_TITLE = 'Sales Tools for Small Business India — Free & Offline';
export const HOME_DESCRIPTION =
  'Free, offline sales tools for India: UPI QR, WhatsApp links, message templates, QR codes, vCard, and business cards. No signup, stays on device.';
export const HOME_H1 = 'Sales tools for small business India';

export const HOME_ABOUT =
  'SalesKit is a free collection of practical, offline-first sales tools built for small business owners, shopkeepers, freelancers, and field sales reps across India. Instead of juggling slow apps, forced logins, or monthly subscriptions, every utility runs directly in your mobile or desktop browser with zero setup. Today you can generate UPI QR codes with pre-filled rupee amounts, build click-to-chat WhatsApp links, reuse 30 bilingual English and Hindi message templates, create QR codes for Wi-Fi or web links, export RFC-compliant vCard contact files, and download printable 1600×1000 PNG business cards with embedded contact QR codes. Upcoming tools add an offline lead follow-up tracker, quote builder, GST invoice builder, and commission calculator. Because SalesKit is a local-only Progressive Web App, customer phone numbers, UPI IDs, contact cards, and message drafts never leave your device. There is no account, no cloud database, and no server processing payments or reading private messages. Once loaded once on your phone, every finished tool continues working offline on weak mobile networks, with one-tap JSON backup and restore inside Settings whenever you switch phones or clear browser storage.';

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'Are all SalesKit tools free to use without signup?',
    answer:
      'Yes. Every tool on SalesKit is free with no login, no OTP, no account creation, and no paid tier. Open any tool and start generating immediately.',
  },
  {
    question: 'Do these sales tools work offline after the first visit?',
    answer:
      'Yes. SalesKit installs as a Progressive Web App and caches tool code locally on your device. After loading once, all finished generators run smoothly even with mobile data turned off.',
  },
  {
    question: 'Where is my customer and business data stored?',
    answer:
      'All data stays inside your browser on your own device using localStorage and IndexedDB. Nothing is uploaded to any server or shared with third parties, and you can export or clear your data anytime in Settings.',
  },
  {
    question: 'Which tools are live right now and what is coming next?',
    answer:
      'Six tools are live today: UPI QR Generator, WhatsApp Link Generator, Message Template Manager, General QR Generator, vCard Generator, and Business Card Generator. Lead Tracker, Quote Builder, Invoice Builder, and Commission Calculator are coming soon.',
  },
];

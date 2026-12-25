import type { ComponentType } from 'react';

export type Category =
  | 'Payments'
  | 'Messaging'
  | 'QR & Identity'
  | 'Leads'
  | 'Documents'
  | 'Calculators';

export interface ToolSeo {
  keyword: string;
  title: string;
  description: string;
  h1: string;
}

export interface ToolEntry {
  slug: string;
  name: string;
  category: Category;
  icon: string;
  description: string;
  component: () => Promise<{ default: ComponentType }>;
  seo: ToolSeo;
  isBuilt: boolean;
  relatedSlugs: string[];
}

export const CATEGORIES: Category[] = [
  'Payments',
  'Messaging',
  'QR & Identity',
  'Leads',
  'Documents',
  'Calculators',
];

const loadPlaceholder = () => import('./placeholder');

export const TOOLS: ToolEntry[] = [
  {
    slug: 'upi-qr',
    name: 'UPI QR Generator',
    category: 'Payments',
    icon: 'qr-pay',
    description: 'Generate a UPI QR with pre-filled amount for instant payment',
    component: () => import('./upi-qr'),
    seo: {
      keyword: 'upi qr code generator with amount',
      title: 'UPI QR Code Generator with Amount — Free & Offline',
      description: 'Create a UPI QR code with a pre-filled amount. Works offline, no signup, no fees.',
      h1: 'UPI QR Code Generator',
    },
    isBuilt: true,
    relatedSlugs: ['qr-generator', 'invoice'],
  },
  {
    slug: 'wa-link',
    name: 'WhatsApp Link Generator',
    category: 'Messaging',
    icon: 'whatsapp',
    description: 'Build wa.me click-to-chat links with pre-filled messages',
    component: () => import('./wa-link'),
    seo: {
      keyword: 'whatsapp link generator',
      title: 'WhatsApp Link Generator — Free Click-to-Chat',
      description: 'Generate wa.me links with pre-filled messages. Works offline, no signup.',
      h1: 'WhatsApp Link Generator',
    },
    isBuilt: true,
    relatedSlugs: ['templates', 'leads'],
  },
  {
    slug: 'templates',
    name: 'Message Template Manager',
    category: 'Messaging',
    icon: 'message',
    description: 'Save and reuse WhatsApp message templates with variables',
    component: () => import('./templates'),
    seo: {
      keyword: 'whatsapp message template generator',
      title: 'WhatsApp Message Template Manager — Free',
      description: 'Store and reuse message templates with {name}, {company}, {amount} variables.',
      h1: 'Message Template Manager',
    },
    isBuilt: true,
    relatedSlugs: ['wa-link', 'leads'],
  },
  {
    slug: 'qr-generator',
    name: 'General QR Generator',
    category: 'QR & Identity',
    icon: 'qr',
    description: 'Create QR codes for URLs, text, Wi-Fi, phone, email',
    component: () => import('./qr-generator'),
    seo: {
      keyword: 'qr code generator free',
      title: 'Free QR Code Generator — URL, Wi-Fi, Text',
      description: 'Generate QR codes for URLs, Wi-Fi, text, phone, email. Download PNG or SVG.',
      h1: 'QR Code Generator',
    },
    isBuilt: true,
    relatedSlugs: ['upi-qr', 'vcard', 'business-card'],
  },
  {
    slug: 'vcard',
    name: 'vCard Generator',
    category: 'QR & Identity',
    icon: 'contact',
    description: 'Create vCard files and QR codes for digital business cards',
    component: () => import('./vcard'),
    seo: {
      keyword: 'vcard qr code generator',
      title: 'vCard QR Code Generator — Free Digital Business Card',
      description: 'Create .vcf files and QR codes for your digital business card. Works offline.',
      h1: 'vCard Generator',
    },
    isBuilt: true,
    relatedSlugs: ['business-card', 'qr-generator'],
  },
  {
    slug: 'business-card',
    name: 'Business Card Generator',
    category: 'QR & Identity',
    icon: 'contact',
    description: 'Downloadable business card with vCard QR code',
    component: () => import('./business-card'),
    seo: {
      keyword: 'business card generator with qr code',
      title: 'Business Card Generator with QR Code — Free PNG Download',
      description: 'Create a printable business card with your vCard QR code. Download PNG, works offline, no signup.',
      h1: 'Business Card Generator',
    },
    isBuilt: true,
    relatedSlugs: ['vcard', 'qr-generator'],
  },
  {
    slug: 'leads',
    name: 'Lead & Follow-up Tracker',
    category: 'Leads',
    icon: 'users',
    description: 'Track leads, follow-ups, and deal stages offline',
    component: loadPlaceholder,
    seo: {
      keyword: 'sales lead tracker offline',
      title: 'Offline Sales Lead Tracker — Free, No Signup',
      description: 'Track leads, follow-up dates, and deal stages. Data stays on your device.',
      h1: 'Lead & Follow-up Tracker',
    },
    isBuilt: false,
    relatedSlugs: ['wa-link', 'quote', 'templates'],
  },
  {
    slug: 'quote',
    name: 'Quote Builder',
    category: 'Documents',
    icon: 'file-text',
    description: 'Build and print professional quotes with auto totals',
    component: loadPlaceholder,
    seo: {
      keyword: 'quote generator pdf free',
      title: 'Free Quote Generator — Print to PDF',
      description: 'Build quotes with line items, discounts, tax. Print to PDF. No signup.',
      h1: 'Quote Builder',
    },
    isBuilt: false,
    relatedSlugs: ['invoice', 'leads'],
  },
  {
    slug: 'invoice',
    name: 'Invoice Builder',
    category: 'Documents',
    icon: 'receipt',
    description: 'Create GST-ready invoices with auto numbering and PDF export',
    component: loadPlaceholder,
    seo: {
      keyword: 'invoice generator free gst',
      title: 'Free Invoice Generator — GST Ready, PDF Export',
      description: 'Create GST invoices with auto numbering, totals, and PDF export.',
      h1: 'Invoice Builder',
    },
    isBuilt: false,
    relatedSlugs: ['quote', 'upi-qr'],
  },
  {
    slug: 'commission',
    name: 'Commission Calculator',
    category: 'Calculators',
    icon: 'calculator',
    description: 'Calculate sales commissions with flat, tiered, and split structures',
    component: loadPlaceholder,
    seo: {
      keyword: 'sales commission calculator',
      title: 'Sales Commission Calculator — Flat, Tiered, Split',
      description: 'Calculate sales commissions with flat, tiered, and quota-accelerator structures.',
      h1: 'Commission Calculator',
    },
    isBuilt: false,
    relatedSlugs: ['quote', 'invoice'],
  },
];

export function getToolBySlug(slug: string): ToolEntry | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

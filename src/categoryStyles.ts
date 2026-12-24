import type { ToolIconKey } from './icons';
import type { Category } from './tools/registry';

export interface CategoryStyle {
  stripClass: string;
  tileClass: string;
  icon: ToolIconKey;
}

export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  Payments: {
    stripClass: 'bg-[#CDEFD8]',
    tileClass: 'bg-[#CDEFD8] text-slate-900',
    icon: 'qr-pay',
  },
  Messaging: {
    stripClass: 'bg-[#BFE3FF]',
    tileClass: 'bg-[#BFE3FF] text-slate-900',
    icon: 'whatsapp',
  },
  'QR & Identity': {
    stripClass: 'bg-[#E2D6FF]',
    tileClass: 'bg-[#E2D6FF] text-slate-900',
    icon: 'qr',
  },
  Leads: {
    stripClass: 'bg-[#FFF0B3]',
    tileClass: 'bg-[#FFF0B3] text-slate-900',
    icon: 'users',
  },
  Documents: {
    stripClass: 'bg-[#FFD9CC]',
    tileClass: 'bg-[#FFD9CC] text-slate-900',
    icon: 'file-text',
  },
  Calculators: {
    stripClass: 'bg-[#D6E4FF]',
    tileClass: 'bg-[#D6E4FF] text-slate-900',
    icon: 'calculator',
  },
};

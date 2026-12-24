import { BUILTIN_TEMPLATES_PART_1 } from './builtinTemplatesPart1';
import { BUILTIN_TEMPLATES_PART_2 } from './builtinTemplatesPart2';

export const TEMPLATE_CATEGORIES = [
  'Account',
  'Payments',
  'Orders',
  'Shipping',
  'Appointments',
  'Travel',
  'Billing',
  'Loyalty',
  'Support',
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export interface BuiltinTemplate {
  id: string;
  kind: 'builtin';
  name: string;
  category: TemplateCategory;
  body_en: string;
  body_hi: string;
}

export const BUILTIN_TEMPLATES: BuiltinTemplate[] = [
  ...BUILTIN_TEMPLATES_PART_1,
  ...BUILTIN_TEMPLATES_PART_2,
];

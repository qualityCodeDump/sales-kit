import type { ReactNode } from 'react';

export type ToolIconKey =
  | 'qr-pay'
  | 'whatsapp'
  | 'message'
  | 'qr'
  | 'contact'
  | 'users'
  | 'file-text'
  | 'receipt'
  | 'calculator';

export type UiIconKey =
  | 'home'
  | 'star'
  | 'star-filled'
  | 'settings'
  | 'search'
  | 'edit'
  | 'download'
  | 'upload'
  | 'trash'
  | 'back'
  | 'offline'
  | 'install'
  | 'close';

const TOOL_PATHS: Record<ToolIconKey, ReactNode> = {
  'qr-pay': (
    <>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
      <path d="M14 14h3v3h-3zM19 19h1v1h-1zM19 14h1v3h-1zM14 19h3v1h-3z" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.4-4A8 8 0 1112 20a8 8 0 01-3.9-1z" />
      <path d="M9.5 9.5c.8 2 2.5 3.7 4.5 4.5l1.2-1.2" />
    </>
  ),
  message: (
    <>
      <path d="M4 5h16v11H8l-4 4z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
  qr: (
    <>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
      <path d="M14 14h6v6h-6z" />
    </>
  ),
  contact: (
    <>
      <path d="M4 5h16v14H4z" />
      <path d="M9 11a2 2 0 104 0 2 2 0 00-4 0zM7 17a4 4 0 018 0" />
    </>
  ),
  users: (
    <>
      <path d="M9 11a3 3 0 100-6 3 3 0 000 6zM3 19a6 6 0 0112 0" />
      <path d="M16 11a2.5 2.5 0 100-5M21 19a5 5 0 00-4-4.9" />
    </>
  ),
  'file-text': (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13h7M9 17h5" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  calculator: (
    <>
      <path d="M5 3h14v18H5z" />
      <path d="M8 7h8v3H8zM9 14h1M14 14h1M9 17h1M14 17h1" />
    </>
  ),
};

const UI_PATHS: Record<UiIconKey, ReactNode> = {
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  star: <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  'star-filled': (
    <path
      fill="currentColor"
      d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
    />
  ),
  settings: (
    <>
      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1-1.9 3.3-.2-.1a1.7 1.7 0 00-2 .3l-.1.1h-3.8l-.1-.1a1.7 1.7 0 00-2-.3l-.2.1-1.9-3.3.1-.1a1.7 1.7 0 00.3-1.8v-6a1.7 1.7 0 00-.3-1.8l-.1-.1 1.9-3.3.2.1a1.7 1.7 0 002-.3l.1-.1h3.8l.1.1a1.7 1.7 0 002 .3l.2-.1 1.9 3.3-.1.1a1.7 1.7 0 00-.3 1.8z" />
    </>
  ),
  search: <path d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3" />,
  edit: <path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17z" />,
  download: <path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />,
  upload: <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  back: <path d="M15 5l-7 7 7 7" />,
  offline: <path d="M2 8.8a15 15 0 0120 0M5.5 12.5a10 10 0 0113 0M9 16a5 5 0 016 0M3 3l18 18" />,
  install: <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

interface IconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = 'h-5 w-5' }: IconProps) {
  const path = TOOL_PATHS[name as ToolIconKey] ?? TOOL_PATHS.qr;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {path}
    </svg>
  );
}

export function UiIcon({ name, className = 'h-5 w-5' }: { name: UiIconKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {UI_PATHS[name]}
    </svg>
  );
}

/** Набор линейных иконок проекта (24×24, stroke). */
const PATHS = {
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5 5-2Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  gauge: 'M4 16a8 8 0 1 1 16 0M12 16l4-5M8 20h8',
  cloud: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.6 4.2 4.2 0 0 0 7 18Zm1 3 1-2m3 2 1-2m3 2 1-2',
  chat: 'M5 5h14v10H10l-4 4v-4H5V5Zm4 5h.01M12 10h.01M15 10h.01',
  cube: 'M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v0M4 7.5l8 4.5 8-4.5M12 12v9',
  phone: 'M6.6 3h2.8l1.4 4.2-2 1.3a12 12 0 0 0 5.7 5.7l1.3-2L20 13.6v2.8A2.6 2.6 0 0 1 17.4 19 14.4 14.4 0 0 1 3 4.6 2.6 2.6 0 0 1 5.6 2',
  pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
  book: 'M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm0 13a3 3 0 0 1 3-3h9',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  download: 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14',
  peak: 'M2 20 9 8l3 5 3-4 7 11H2Zm7-12 1.6 2.6M15 9l1.2 1.8',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#123528" />
      <path d="M4 24 12.5 10l4.5 7 3-4 8 11H4Z" fill="#3dd6c3" />
      <path d="M11 12.4 12.5 10l1.6 2.5-1.6-.6-1.5.5Z" fill="#f3f6f5" />
      <path d="M22.5 5.5v5M20 8h5" stroke="#e5484d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

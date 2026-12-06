import type { Metadata, Viewport } from 'next';
import { Exo_2, Golos_Text } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { Footer, Nav } from '@/components/Nav';
import { PWARegister } from '@/components/PWARegister';

// Golos Text — гротеск, спроектированный для кириллицы (включая казахские буквы); Exo 2 — техничный гротеск для заголовков (как шкалы приборов)
const body = Golos_Text({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], variable: '--font-body', display: 'swap' });
const display = Exo_2({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], variable: '--font-display', weight: ['600', '700', '800'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Mountain Rescue AI — безопасность в горах Алматы',
  description: 'Учебная AI-платформа безопасности туристов в горах Алматы: погода, оценка риска, AI-помощник, SOS и 3D-симулятор.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-192.png' },
  appleWebApp: { capable: true, title: 'Rescue AI', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = { themeColor: '#06140f', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${body.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <AppProvider>
          <Nav />
          <div className="flex-1 pb-20 lg:pb-0">{children}</div>
          <Footer />
          <PWARegister />
        </AppProvider>
      </body>
    </html>
  );
}

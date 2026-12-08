import './globals.css';
import { Space_Grotesk, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import AppShell from '@/components/AppShell';
import AiAssistantWidget from '@/components/AiAssistantWidget';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'INDVIA — Platform Manajemen & Tiket Acara',
    template: '%s | INDVIA',
  },
  description:
    'Temukan, daftar, dan kelola seminar, konser, workshop, serta kompetisi secara mudah dengan sistem tiket digital QR Code otomatis.',
  keywords: [
    'INDVIA',
    'event kampus',
    'seminar nasional',
    'workshop',
    'konser musik',
    'tiket digital QR code',
    'manajemen acara',
  ],
  authors: [{ name: 'Tim Pengembang INDVIA' }],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: 'INDVIA',
    title: 'INDVIA — Platform Manajemen & Tiket Acara',
    description:
      'Daftar seminar, workshop, konser, dan kompetisi dalam hitungan detik. Dapatkan tiket digital QR Code tanpa antre manual.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'INDVIA — Platform Manajemen & Tiket Acara',
    description:
      'Platform manajemen acara modern dengan pendaftaran online dan tiket QR Code.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable}`}
    >
      <body className="bg-[#050807] text-slate-900 min-h-screen antialiased overflow-x-hidden selection:bg-[#22C55E]/25 selection:text-[#14532D]">
        <ToastProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
            <AiAssistantWidget />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
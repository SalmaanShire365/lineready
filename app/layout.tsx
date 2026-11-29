import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'LineReady — work orders from your own manuals',
  description:
    'LineReady turns a problem described on the plant floor into a work order drawn from your own manuals, past work orders and lockout procedures. Every line is sourced, and a supervisor signs off.',
  icons: { icon: './icon.svg' },
  openGraph: {
    title: 'LineReady — work orders from your own manuals',
    description: "Say what's wrong on the line. Get back a work order ready to sign.",
    type: 'website',
  },
};

export const viewport: Viewport = { themeColor: '#0a1416', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

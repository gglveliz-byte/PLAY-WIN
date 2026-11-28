import type { Metadata } from 'next';
import './globals.css';
import './ui-kit.css';

export const metadata: Metadata = {
  title: 'Play Win — Plataforma eSports Competitiva en Tiempo Real',
  description: 'Compite en duelos 1v1 en Micro-Ligas cerradas de 10 jugadores. Partidas sincronizadas con tecnología de árbitro en el servidor y premios semanales.',
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="darkreader-lock" content="darkreader-lock" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Orbitron:wght@700;900&display=swap" rel="stylesheet" />
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                theme: {
                  extend: {
                    fontFamily: {
                      sans: ['"Inter"', 'system-ui', 'sans-serif'],
                    },
                    colors: {
                      surface: {
                        base: '#f6f2ec',
                        card: '#ffffff',
                        cardMuted: '#fcfaf7',
                        pill: '#eee8df'
                      },
                      brand: {
                        orange: '#f0621a',
                        orangeDark: '#d94f0e',
                        orangeLight: '#ffedd5',
                        dark: '#161413'
                      }
                    },
                    boxShadow: {
                      soft: '0 2px 10px -2px rgba(22, 20, 19, 0.05), 0 1px 3px -1px rgba(22, 20, 19, 0.03)',
                      elevated: '0 8px 24px -4px rgba(22, 20, 19, 0.08), 0 2px 6px -2px rgba(22, 20, 19, 0.04)',
                      glowOrange: '0 6px 20px -2px rgba(240, 98, 26, 0.45)'
                    }
                  }
                }
              };
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

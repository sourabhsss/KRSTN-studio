import type { Metadata } from 'next';
import './globals.css';
import LenisProvider from './providers/LenisProvider';
import CustomCursor from './components/CustomCursor/CustomCursor';

export const metadata: Metadata = {
  title: 'KRSTN · Creative Studio',
  description: 'We craft digital experiences that move people. Creative agency Est. 2025.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LenisProvider>
          <CustomCursor />
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}

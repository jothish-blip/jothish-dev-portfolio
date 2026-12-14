import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Ops Console | Jothish Gandham',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function OpsRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

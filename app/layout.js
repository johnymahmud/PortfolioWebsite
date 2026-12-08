import '../styles/base.css';
import '../styles/layout.css';
import '../styles/components.css';
import '../styles/responsive.css';
import '../styles/homepage.css';
import '../styles/work.css';
import '../styles/journal-public.css';
import '../styles/admin/admin.css';
import '../styles/engagement.css';
import '../styles/profile-cv.css';
import { SiteProfileProvider } from '@/components/context/SiteProfileContext';

export const metadata = {
  title: 'Shah Mahmud — Visual Artist & Art Director',
  description: 'Multidisciplinary Visual Artist, Art Director & Creative Strategist Portfolio',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&family=DM+Sans:ital,opsz,wght@0,9..40,300..800;1,9..40,300..800&family=Inter:wght@300..800&family=Manrope:wght@300..800&family=Noto+Sans+Bengali:wght@300..800&family=Noto+Serif+Bengali:wght@400..700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <SiteProfileProvider>
          <div className="site-wrapper">
            {children}
          </div>
        </SiteProfileProvider>
      </body>
    </html>
  );
}

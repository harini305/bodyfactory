import localFont from 'next/font/local';
import './globals.css';
const krona = localFont({ src: './fonts/krona.woff2', variable: '--krona', weight: '400', display: 'swap' });
const albert = localFont({ src: './fonts/albert.woff2', variable: '--albert', weight: '400 600', display: 'swap' });
export const metadata = { title: 'Body Factory Bali | Gym, classes and recovery in Canggu', description: 'Gym, 50+ classes a week, ice bath, hot pool, sauna and café in Canggu, 200m from the beach. Day passes and memberships, open 6am to 10pm every day.' };
export const viewport = { themeColor: '#25282B' };
export default function Layout({ children }) {
  return <html lang="en" className={`${krona.variable} ${albert.variable}`}><body>{children}</body></html>;
}

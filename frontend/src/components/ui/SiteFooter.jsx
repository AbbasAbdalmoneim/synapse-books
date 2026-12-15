import { useSettings } from '../../context/SettingsContext';
import BrandLogo from './BrandLogo';

const PRODUCT_LINKS = ['Library', 'Learning Paths', 'Community'];
const RESOURCE_LINKS = [
  { name: 'Contact Us', page: 'Contact' },
  { name: 'Privacy Policy', page: 'Privacy Policy' },
  { name: 'Terms of Service', page: 'Terms of Service' },
];

/** Public site footer (Home, Contact, Learning Paths explorer). */
export default function SiteFooter({ onNavigate }) {
  const { platform_name } = useSettings();
  const year = new Date().getFullYear();

  const linkClass = 'text-text2 hover:text-accent text-sm transition-colors';

  return (
    <footer className="relative bg-bg2 pt-20 pb-10 border-t border-border">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-blue-500 via-purple-600 to-orange-500 opacity-50" />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <BrandLogo withName />
            <p className="text-text2 text-sm leading-relaxed max-w-xs">
              Empower your learning journey with AI-driven paths, interactive books, and a thriving community.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Product</h5>
            <ul className="flex flex-col gap-4">
              {PRODUCT_LINKS.map((page) => (
                <li key={page}>
                  <button type="button" onClick={() => onNavigate(page)} className={linkClass}>{page}</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Resources</h5>
            <ul className="flex flex-col gap-4">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.page}>
                  <button type="button" onClick={() => onNavigate(link.page)} className={linkClass}>{link.name}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border gap-4">
          <p className="text-text3 text-sm">© {year} {platform_name} Learning. All rights reserved.</p>
          <div className="flex gap-6">
            <button type="button" onClick={() => onNavigate('Privacy Policy')} className="text-text3 hover:text-text text-sm transition-colors">Privacy Policy</button>
            <button type="button" onClick={() => onNavigate('Terms of Service')} className="text-text3 hover:text-text text-sm transition-colors">Terms of Service</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

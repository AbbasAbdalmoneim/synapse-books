import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

/**
 * Top navbar for visitors who are not logged in.
 * Used by the Home page and by the public pages (Library, Community, …),
 * so the links, styles and mobile menu live in ONE place.
 *
 * @param {Array<{name: string, key: string}>} items  Links to show
 * @param {string}   activeKey     Key of the link to highlight
 * @param {Function} onItemClick   Called with the item when a link is clicked
 * @param {Function} onLogoClick
 * @param {Function} onNavigate    Used for the Login / Sign Up buttons
 * @param {boolean}  isDarkMode
 * @param {Function} onThemeToggle Theme button is hidden when not provided
 */
export default function GuestNavbar({ items, activeKey, onItemClick, onLogoClick, onNavigate, isDarkMode, onThemeToggle }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleItem = (item) => {
    setIsMenuOpen(false);
    onItemClick(item);
  };

  const goTo = (page) => {
    setIsMenuOpen(false);
    onNavigate(page);
  };

  const ThemeIcon = isDarkMode ? Sun : Moon;
  const themeIconClass = isDarkMode ? 'w-5 h-5 text-orange-500' : 'w-5 h-5 text-accent';

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 md:px-8 h-16 bg-bg/90 backdrop-blur-xl border-b border-border">
        <button type="button" onClick={onLogoClick} className="shrink-0">
          <BrandLogo withName />
        </button>

        <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-10">
          {items.map((item) => {
            const isActive = item.key === activeKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleItem(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative pb-1 text-sm font-bold uppercase tracking-widest transition-colors duration-300 ${
                  isActive ? 'text-text' : 'text-text2 hover:text-text'
                } after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-accent after:transition-transform after:duration-300 ${
                  isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          {onThemeToggle && (
            <button
              type="button"
              onClick={onThemeToggle}
              className="mr-2 w-10 h-10 flex items-center justify-center rounded-xl text-text2 hover:bg-bg2 transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <ThemeIcon className={themeIconClass} />
            </button>
          )}
          <button type="button" onClick={() => goTo('Login')} className="px-4 py-2 text-sm font-bold uppercase tracking-widest text-text2 hover:text-text transition-colors">
            Login
          </button>
          <button type="button" onClick={() => goTo('Sign Up')} className="rounded-full bg-text px-6 py-2.5 text-sm font-extrabold tracking-wide text-bg shadow-glow2 hover:scale-105 transition-transform duration-200">
            Sign Up
          </button>
        </div>

        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-text hover:bg-bg2 transition-colors"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[99] lg:hidden flex flex-col items-center justify-center space-y-8 bg-bg/95 backdrop-blur-xl">
          {items.map((item) => {
            const isActive = item.key === activeKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleItem(item)}
                className={`relative pb-1 text-2xl font-display font-bold uppercase tracking-widest transition-colors ${isActive ? 'text-accent' : 'text-text hover:text-accent'}`}
              >
                {item.name}
                {isActive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-accent" />}
              </button>
            );
          })}
          <div className="mt-8 flex w-full flex-col gap-4 border-t border-border px-8 pt-8">
            {onThemeToggle && (
              <button type="button" onClick={onThemeToggle} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border py-4 font-bold uppercase tracking-widest text-text">
                <ThemeIcon className={themeIconClass} />
                <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            )}
            <button type="button" onClick={() => goTo('Login')} className="w-full rounded-2xl border border-border py-4 font-bold uppercase tracking-widest text-text">
              Login
            </button>
            <button type="button" onClick={() => goTo('Sign Up')} className="w-full rounded-2xl bg-accent py-4 font-bold uppercase tracking-widest text-white shadow-glow">
              Sign Up
            </button>
          </div>
        </div>
      )}
    </>
  );
}

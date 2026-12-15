import { useSettings } from '../../context/SettingsContext';

/**
 * Synapse logo mark that switches automatically between the light and dark
 * theme versions (via the `logo-light-theme` / `logo-dark-theme` CSS classes).
 *
 * @param {string}  size      Tailwind size classes for the mark (default "w-8 h-8")
 * @param {boolean} withName  Also show the platform name next to the mark
 */
export default function BrandLogo({ size = 'w-8 h-8', withName = false, nameClassName = 'text-xl', className = '' }) {
  const { platform_name } = useSettings();

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`${size} flex items-center justify-center shrink-0`}>
        <img src="/brand/logo-purple.webp" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
        <img src="/brand/logo-white.webp" className="w-full h-full object-contain logo-dark-theme" alt="" aria-hidden="true" />
      </span>
      {withName && (
        <span className={`font-display font-bold tracking-tight text-text ${nameClassName}`}>{platform_name}</span>
      )}
    </span>
  );
}

import styles from './BrandLogo.module.css';

interface BrandLogoProps {
  variant: 'header' | 'hero';
  className?: string;
}

/**
 * Renders the official Umamao papaya mascot mark using the web-optimized asset.
 */
export function BrandLogo({ variant, className }: BrandLogoProps) {
  const classes = [styles.logo, styles[variant], className].filter(Boolean).join(' ');
  return (
    <img
      className={classes}
      src="/brand/umamao-logo.webp"
      alt=""
      width={512}
      height={353}
      decoding="async"
    />
  );
}

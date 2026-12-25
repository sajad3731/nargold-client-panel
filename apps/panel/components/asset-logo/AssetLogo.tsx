interface Props {
  /** External currency logo URL (rendered with a plain <img>, not next/image). */
  src?: string | null;
  alt?: string;
  size?: number;
  className?: string;
}

/**
 * Renders a circular currency/asset logo, falling back to a muted placeholder
 * when no URL is available. Currency logos are external URLs not configured for
 * next/image, so a plain <img> is intentional.
 */
const AssetLogo = ({ src, alt = "", size = 24, className = "" }: Props) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element -- currency logo URL comes from the API (any host, often SVG)
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`rounded-full object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  ) : (
    <div className={`rounded-full bg-muted ${className}`} style={{ width: size, height: size }} />
  );

export default AssetLogo;

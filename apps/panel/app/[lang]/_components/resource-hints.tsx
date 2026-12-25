/**
 * Early connection hints for the two cross-origin hosts the panel always hits:
 * the API (every authenticated query) and the object storage that serves
 * UI-element banner images.
 *
 * Both are discovered late — the API only after hydration wires the access
 * token, the banner CDN only after `/ui-elements` responds — so without a hint
 * their DNS + TLS handshake lands on the LCP critical path. React 19 hoists
 * these `<link>` elements into `<head>`, so rendering them here (a Server
 * Component) emits them with the initial HTML.
 *
 * API_URL is the runtime env (see ApiBaseUrlScript); NEXT_PUBLIC_API_URL is the
 * build-time fallback. NEXT_PUBLIC_CDN_ORIGIN is optional — when unset no CDN
 * hint is emitted rather than guessing a bucket.
 */

const originOf = (value?: string): string | null => {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

export function ResourceHints() {
  const apiOrigin = originOf(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL);
  const cdnOrigin = originOf(process.env.NEXT_PUBLIC_CDN_ORIGIN);

  return (
    <>
      {apiOrigin ? (
        <>
          <link rel="preconnect" href={apiOrigin} crossOrigin="anonymous" />
          <link rel="dns-prefetch" href={apiOrigin} />
        </>
      ) : null}
      {cdnOrigin ? (
        <>
          <link rel="preconnect" href={cdnOrigin} />
          <link rel="dns-prefetch" href={cdnOrigin} />
        </>
      ) : null}
    </>
  );
}

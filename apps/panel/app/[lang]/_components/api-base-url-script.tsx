/**
 * Injects runtime API base URL for the browser client.
 * Uses `API_URL` (server runtime env) so the same image can target
 * dev or prod without rebuilding. Falls back to NEXT_PUBLIC_API_URL.
 */
export function ApiBaseUrlScript() {
  const apiUrl =
    process.env.API_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
    "";

  return (
    <script
      // eslint-disable-next-line react/no-danger -- inline bootstrap script; the only input is a JSON-encoded env var
      dangerouslySetInnerHTML={{
        __html: `window.__API_BASE_URL__=${JSON.stringify(apiUrl)};`,
      }}
    />
  );
}

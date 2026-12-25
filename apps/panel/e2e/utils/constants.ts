export const PANEL_ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "3101"}`;

export function hasE2eCredentials(): boolean {
  return Boolean(process.env.E2E_PHONE && process.env.E2E_PASSWORD);
}

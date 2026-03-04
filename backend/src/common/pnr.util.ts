/**
 * Generates a unique 6-character alphanumeric PNR (A-Z, 0-9).
 * Caller is responsible for checking DB uniqueness and retrying if needed.
 */
export function generatePnr(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
}

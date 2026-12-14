const DAY_MS = 86400000;
const EARLY_CHECKOUT_FEE_NIGHTS = 1;

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function nightsBetween(checkIn: string, checkOut: string) {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / DAY_MS);
}

export type EarlyCheckoutQuote = {
  requestedCheckOut: string;
  originalNights: number;
  unusedNights: number;
  nightlyRate: number;
  unusedValue: number;
  fee: number;
  refund: number;
};

export function earlyCheckoutQuote(
  booking: { checkIn: string; checkOut: string; total: number },
  requestedCheckOut: string,
): EarlyCheckoutQuote | null {
  if (!isIsoDate(requestedCheckOut) || requestedCheckOut <= booking.checkIn || requestedCheckOut >= booking.checkOut) return null;
  const originalNights = nightsBetween(booking.checkIn, booking.checkOut);
  if (originalNights <= 0 || booking.total < 0) return null;
  const unusedNights = nightsBetween(requestedCheckOut, booking.checkOut);
  if (unusedNights <= 0) return null;
  const nightlyRate = Math.floor(booking.total / originalNights);
  const unusedValue = Math.floor((booking.total * unusedNights) / originalNights);
  const fee = Math.min(unusedValue, nightlyRate * EARLY_CHECKOUT_FEE_NIGHTS);
  return {
    requestedCheckOut,
    originalNights,
    unusedNights,
    nightlyRate,
    unusedValue,
    fee,
    refund: Math.max(0, unusedValue - fee),
  };
}

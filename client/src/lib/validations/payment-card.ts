/** Standard card number length for GreenMind (Visa/Mastercard-style 16 digits). */
export const CARD_NUMBER_DIGIT_LENGTH = 16;

export function normalizeCardNumberInput(value: string): string {
  return value.replace(/\s+/g, "").replace(/\D/g, "");
}

export function isValidCardNumberLength(normalized: string): boolean {
  return /^\d{16}$/.test(normalized);
}

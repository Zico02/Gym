/** Normalises to E.164. Local numbers (06…, 07…, 05…) are read as Moroccan. Returns null if invalid. */
export function normalizePhone(input: string): string | null {
  let value = input.replace(/[\s().\-]/g, "");
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  if (/^0[5-8]\d{8}$/.test(value)) return `+212${value.slice(1)}`;
  if (/^212[5-8]\d{8}$/.test(value)) return `+${value}`;
  if (/^\+2120[5-8]\d{8}$/.test(value)) return `+212${value.slice(5)}`;
  if (value.startsWith("+212")) return /^\+212[5-8]\d{8}$/.test(value) ? value : null;
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}

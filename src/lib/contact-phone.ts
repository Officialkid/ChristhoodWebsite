import "server-only";

// Numbers that must never show on the site or be saved again, including in older saved settings.
// This file never reaches a visitor's browser.
const retiredPhones = [];

const normal = (value: string) => {
  const d = value.replace(/\D/g, "");
  return d.startsWith("0") ? `254${d.slice(1)}` : d.length === 9 ? `254${d}` : d;
};

export function isRetiredPhone(value: string | null | undefined): boolean {
  return !!value && retiredPhones.includes(normal(value));
}

/** Drops any retired number from a saved phone list. */
export function activePhones<T extends { display: string; tel: string }>(phones: T[]): T[] {
  return phones.filter((p) => !isRetiredPhone(p.tel) && !isRetiredPhone(p.display));
}

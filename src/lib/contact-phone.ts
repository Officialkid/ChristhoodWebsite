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

type Phone = { label: string; display: string; tel: string };

/** In a saved phone list, swaps any retired number for the church's current line (keeping its label) and drops repeats. */
export function activePhones<T extends Phone>(phones: T[], current: T): T[] {
  const seen = new Set<string>();
  return phones
    .map((p) => (isRetiredPhone(p.tel) || isRetiredPhone(p.display) ? { ...current, label: p.label || current.label } : p))
    .filter((p) => {
      const key = normal(p.tel || p.display);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

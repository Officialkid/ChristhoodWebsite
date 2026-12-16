import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";

// Numbers that must never show on the site or be saved again, including in older saved settings.
// Only slow salted fingerprints are kept here, never the number itself, so this public file cannot be used to find it.
const SALT = "christhood-retired-phone-v1";
const retiredFingerprints = ["c8d3ec13c11493d25402ad6f179bf20da8939aef448027cc0e10217f5f83ad5a"];

const normal = (value: string) => {
  const d = value.replace(/\D/g, "");
  return d.startsWith("0") ? `254${d.slice(1)}` : d.length === 9 ? `254${d}` : d;
};

const checked = new Map<string, boolean>();

export function isRetiredPhone(value: string | null | undefined): boolean {
  const n = value ? normal(value) : "";
  if (!/^254\d{9}$/.test(n)) return false;
  const known = checked.get(n);
  if (known !== undefined) return known;
  const mine = scryptSync(n, SALT, 32, { N: 16384 });
  const hit = retiredFingerprints.some((f) => timingSafeEqual(mine, Buffer.from(f, "hex")));
  checked.set(n, hit);
  return hit;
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

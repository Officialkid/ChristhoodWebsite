/**
 * Phone numbers are never printed on public pages. Pages show Call and WhatsApp buttons instead.
 * A number travels to the browser only as a token and is turned back into digits when someone presses a button,
 * so scrapers and search engines reading the page do not find a number.
 */
export type ReachLine = { label: string; token: string };

const digitsOf = (value: string) => value.replace(/\D/g, "");

/** Turns a number (any format) into a token that holds no readable digits. */
export const reachToken = (number: string): string => btoa([...digitsOf(number)].reverse().join(""));

/** The digits behind a token, for the moment a button is pressed. */
export const reachDigits = (token: string): string => [...atob(token)].reverse().join("");

export const reachLines = (phones: { label: string; tel: string }[]): ReachLine[] =>
  phones.map((p) => ({ label: p.label, token: reachToken(p.tel) }));

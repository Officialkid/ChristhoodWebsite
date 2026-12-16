// Do not display or use the retired general inbox, including older saved settings.
const retiredContactEmail = "christhoodministries01@gmail.com";

export function activeContactEmail(value: string | null | undefined, retiredReplacement = ""): string {
  const email = value?.trim() ?? "";
  return email.toLowerCase() === retiredContactEmail ? retiredReplacement : email;
}

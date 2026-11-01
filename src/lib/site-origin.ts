const FALLBACK = "http://localhost:3100";

export function siteOrigin(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value || !/^https?:\/\/[^\s]+$/.test(value)) {
    return FALLBACK;
  }
  return value.replace(/\/$/, "");
}

// The original Vercel project URL is still set in some environments but returns 404.
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

export const siteUrl =
  configuredUrl && configuredUrl !== "https://portfolio-venkateswar.vercel.app"
    ? configuredUrl
    : "https://portfolio-venkateswar-drab.vercel.app";

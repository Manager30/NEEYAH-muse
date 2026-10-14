const rawUrl = process.env.NEXT_PUBLIC_APP_URL || "https://neeyahmuse.com";

export const SITE_URL = rawUrl.replace(/\/+$/, "");
export const SITE_NAME = "NEEYAH Muse";
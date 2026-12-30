import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://autism-nine-lac.vercel.app";
const ROUTES = ["/", "/today", "/now", "/path", "/weeks", "/more", "/blueprint", "/start", "/plan", "/pillars", "/safety", "/tracker", "/environment", "/board", "/values", "/progress", "/reminders", "/summary", "/about", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({ url: `${BASE}${path}` }));
}

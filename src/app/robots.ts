import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Pages behind login are left out so search engines and AI assistants spend their time on public pages.
const privatePaths = ["/admin", "/settings", "/api/", "/auth/", "/reset", "/members", "/member-resources", "/huddles/", "/sport-overview/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      // Named AI assistants are welcome to read the public pages.
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

/** schema.org data so Google and AI assistants know who runs the community and what it offers. */
export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsOrganization",
        "@id": `${SITE_URL}/#org`,
        name: "Unplug Sports",
        legalName: "Unplug Sports Company",
        alternateName: ["Unplug Sports Community", "Unplug Academy", "The Softball Hive of South Africa"],
        url: "https://unplugsports.co.za",
        logo: `${SITE_URL}/logo.png`,
        email: "admin@unplugsports.co.za",
        slogan: "Play for the love of the game!",
        description: SITE_DESCRIPTION,
        sport: ["Softball", "Flag football"],
        foundingDate: "2021",
        areaServed: { "@type": "Country", name: "South Africa" },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Crafford Stadium",
          addressLocality: "Rietondale, Pretoria",
          addressRegion: "Gauteng",
          addressCountry: "ZA",
        },
        sameAs: ["https://unplugsports.co.za", "https://akademie.unplugsports.co.za"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: ["en-ZA", "af-ZA"],
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "Course",
        name: "3D Coaching: Heart, Mind, Body",
        description: "Unplug Sports coaching course built on the 3D model: train the Body, train the Mind and care for the Heart.",
        provider: { "@id": `${SITE_URL}/#org` },
        url: `${SITE_URL}/membership`,
      },
      {
        "@type": "Course",
        name: "Softball Umpire course",
        description: "Online softball umpire course for South African umpires, from Unplug Sports.",
        provider: { "@id": `${SITE_URL}/#org` },
        url: `${SITE_URL}/membership`,
        offers: { "@type": "Offer", price: "1500", priceCurrency: "ZAR", category: "Paid" },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

import type { Metadata } from "next";

export const origin = "https://www.webjothishanalyst.site";
export const homeTitle = "Jothish Gandham | SOC Analyst & Cybersecurity Portfolio";

export function portfolioMetadata(path: string, title: string, description: string): Metadata {
  const url = origin + path;
  const images = [{ url: origin + "/images/profile.jpeg", alt: "Jothish Gandham" }];
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, images, siteName: "Jothish Gandham",
      type: path === "/about" || path === "/resume" ? "profile" : "website",
    },
    twitter: { card: "summary", title, description, images },
  };
}

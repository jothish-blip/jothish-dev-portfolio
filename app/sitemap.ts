import type { MetadataRoute } from "next";
import { googleSpecializations } from "@/components/sections/about/data";
import { origin } from "@/lib/portfolioSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/resume", "/contact", "/skills",
    ...googleSpecializations.map(({ slug }) => `/certificates/${slug}`),
  ];
  return paths.map(path => ({ url: origin + path }));
}

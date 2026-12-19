import {
  courseSlugs,
  courseUrl,
  detectionSlugs,
} from "@/lib/projects/courseRoutes";
import type { MetadataRoute } from "next";
import { googleSpecializations } from "@/components/sections/about/data";
import { origin } from "@/lib/portfolioSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/about",
    "/resume",
    "/contact",
    "/skills",
    "/projects/linux-server-hardening",
    "/projects/linux-soc-investigation",
    ...courseSlugs.map((slug) => "/projects/" + slug),
    ...detectionSlugs.map((_, index) => courseUrl("07." + (index + 1))),
    ...googleSpecializations.map(({ slug }) => `/certificates/${slug}`),
  ];
  return paths.map((path) => ({ url: origin + path }));
}

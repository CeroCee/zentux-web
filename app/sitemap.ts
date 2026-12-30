import type { MetadataRoute } from "next";
import { slugs } from "@/lib/catalog";
import { alternates, langs } from "@/lib/idiomas";

const paths = ["/", "/products", "/plus", "/cloud", "/instalar", ...Object.values(slugs).map((slug) => `/products/${slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return paths.flatMap((path) =>
    langs.map((lang) => {
      const { canonical, languages } = alternates(lang, path);
      return { url: canonical, lastModified, alternates: { languages } };
    })
  );
}

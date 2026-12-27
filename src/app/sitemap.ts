import type { MetadataRoute } from "next";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { fetchCatalog } from "@/lib/catalog";
import { fetchBlogs } from "@/lib/blogs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, blogs] = await Promise.all([fetchCatalog(), fetchBlogs()]);
  const currentDate = new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE.url,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
      images: [`${SITE.url}${IMAGES.products.makhanaPackets}`, `${SITE.url}${IMAGES.brand.logo}`],
    },
    {
      url: `${SITE.url}/shop`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE.url}/blog`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE.url}/about`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE.url}/contact`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => {
    // Give flagship search targets maximum priority
    const isPriorityProduct = [
      "katarni-chura",
      "gaya-tilkut",
      "chana-sattu",
      "roasted-makhana",
      "peri-peri-makhana",
      "mint-makhana",
      "flavoured-makhana",
    ].includes(product.slug);

    const imageKey = product.image as keyof typeof IMAGES.catalog;
    const fallbackImg = IMAGES.catalog[imageKey] || IMAGES.brand.logo;
    const productImages = (product.images && product.images.length > 0 ? product.images : [fallbackImg]).map(
      (img) => (img.startsWith("http") ? img : `${SITE.url}${img}`)
    );

    return {
      url: `${SITE.url}/shop/${product.slug}`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: isPriorityProduct ? 0.95 : 0.85,
      images: productImages,
    };
  });

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE.url}/blog/${blog.slug}`,
    lastModified: blog.updatedAt || currentDate,
    changeFrequency: "weekly",
    priority: 0.8,
    images: [blog.image.startsWith("http") ? blog.image : `${SITE.url}${blog.image}`],
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}


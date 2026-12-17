import { SITE } from "@/constants/site";
import { IMAGES } from "@/constants/images";
import type { CatalogProduct } from "@/types/catalog";

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    legalName: SITE.legalName,
    alternateName: [SITE.brandName, "Crunchzilla Foods", "Crunchzilla India"],
    url: SITE.url,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.url}${IMAGES.brand.logo}`,
      caption: `${SITE.name} Logo`,
    },
    image: `${SITE.url}${IMAGES.brand.logo}`,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phoneDisplay,
    areaServed: "IN",
    foundingLocation: {
      "@type": "Place",
      name: "Bihar, India",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE.phoneDisplay,
      contactType: "customer service",
      availableLanguage: ["English", "Hindi"],
      areaServed: "IN",
    },
    sameAs: [
      SITE.facebookUrl,
      SITE.instagramUrl,
      SITE.whatsappCommunityUrl,
    ],
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    alternateName: "Crunchzilla - Authentic Food Products from Bihar",
    inLanguage: "en-IN",
    description: SITE.description,
    publisher: {
      "@id": `${SITE.url}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.url}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Store", "FoodEstablishment"],
    "@id": `${SITE.url}/#store`,
    name: `${SITE.name} - Authentic Bihar Food Products Near You`,
    url: SITE.url,
    logo: `${SITE.url}${IMAGES.brand.logo}`,
    image: `${SITE.url}${IMAGES.brand.logo}`,
    description:
      "Order authentic traditional food products from Bihar online: Fresh Gaya Tilkut, Pure Wood-Fired Chana Sattu, Artisanal Mithila Makhana, and Fragrant Katarni Chura near you. 1-hour fast delivery in Bangalore, Bihar, and nationwide delivery across India.",
    telephone: SITE.phoneDisplay,
    email: SITE.email,
    priceRange: "₹150 - ₹1600",
    paymentAccepted: "Cash on Delivery, UPI, Cards, Net Banking, WhatsApp Order",
    currenciesAccepted: "INR",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "12.9716",
      longitude: "77.5946",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    knowsAbout: [
      "Gaya Tilkut",
      "Tilkut near me",
      "Tilkut near by me",
      "Pure Chana Sattu",
      "Sattu near me",
      "Sattu near by me",
      "Mithila Makhana",
      "Makhana near me",
      "Makhana near by me",
      "Flavoured Makhana",
      "Katarni Chura",
      "Chura near me",
      "Organic Desi Gud",
      "Authentic Bihar Food Products",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Authentic Bihar Staples & Healthy Snacks",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Gaya Tilkut (Handmade Gud)",
            url: `${SITE.url}/shop/gaya-tilkut`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Artisanal Super Premium Makhana 6+ HP",
            url: `${SITE.url}/shop/roasted-makhana`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Artisanal Flavoured Makhana (90g Box)",
            url: `${SITE.url}/shop/flavoured-makhana`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Pure Roasted Chana Sattu",
            url: `${SITE.url}/shop/chana-sattu`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Artisanal Katarni Chura",
            url: `${SITE.url}/shop/katarni-chura`,
          },
        },
      ],
    },
    areaServed: [
      {
        "@type": "City",
        name: "Bengaluru",
        alternateName: [
          "Bangalore",
          "Bangalore Urban",
          "Bangalore South",
          "Whitefield",
          "Koramangala",
          "Indiranagar",
          "HSR Layout",
          "Electronic City",
        ],
        sameAs: "https://en.wikipedia.org/wiki/Bangalore",
      },
      {
        "@type": "State",
        name: "Bihar",
        sameAs: "https://en.wikipedia.org/wiki/Bihar",
      },
      {
        "@type": "City",
        name: "Patna",
        sameAs: "https://en.wikipedia.org/wiki/Patna",
      },
      {
        "@type": "City",
        name: "Gaya",
        sameAs: "https://en.wikipedia.org/wiki/Gaya_(India)",
      },
      {
        "@type": "City",
        name: "Darbhanga",
        sameAs: "https://en.wikipedia.org/wiki/Darbhanga",
      },
      {
        "@type": "City",
        name: "Bhagalpur",
      },
      {
        "@type": "City",
        name: "Muzaffarpur",
      },
      {
        "@type": "City",
        name: "Delhi",
        alternateName: ["New Delhi", "Delhi NCR", "Noida", "Gurugram"],
        sameAs: "https://en.wikipedia.org/wiki/Delhi",
      },
      {
        "@type": "City",
        name: "Mumbai",
        sameAs: "https://en.wikipedia.org/wiki/Mumbai",
      },
      {
        "@type": "City",
        name: "Hyderabad",
      },
      {
        "@type": "City",
        name: "Pune",
      },
      {
        "@type": "City",
        name: "Kolkata",
      },
      {
        "@type": "City",
        name: "Chennai",
      },
      {
        "@type": "Country",
        name: "India",
        sameAs: "https://en.wikipedia.org/wiki/India",
      },
    ],
  };
}

export function getProductSchema(product: CatalogProduct) {
  const prices = product.variants.map((v) => v.price);
  const lowPrice = Math.min(...prices);
  const highPrice = Math.max(...prices);
  const imageKey = product.image as keyof typeof IMAGES.catalog;
  const imagePath = IMAGES.catalog[imageKey] || IMAGES.brand.logo;
  const productImages =
    product.images && product.images.length > 0
      ? product.images.map((img) => (img.startsWith("http") ? img : `${SITE.url}${img}`))
      : [`${SITE.url}${imagePath}`];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE.url}/shop/${product.slug}#product`,
    name: product.name,
    image: productImages,
    description: product.description,
    sku: `CRUNCH-${product.slug.toUpperCase()}`,
    mpn: `MPN-${product.slug}`,
    brand: {
      "@type": "Brand",
      name: SITE.brandName,
    },
    category: product.category,
    offers: {
      "@type": "AggregateOffer",
      url: `${SITE.url}/shop/${product.slug}`,
      priceCurrency: "INR",
      lowPrice,
      highPrice,
      offerCount: product.variants.length,
      offers: product.variants.map((v) => ({
        "@type": "Offer",
        name: `${product.name} - ${v.label}`,
        price: v.price,
        priceCurrency: "INR",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: `${SITE.url}/shop/${product.slug}`,
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: v.price >= SITE.freeShippingAbove ? 0 : 49,
            currency: "INR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "IN",
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 0,
              maxValue: 1,
              unitCode: "DAY",
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 1,
              maxValue: 3,
              unitCode: "DAY",
            },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "IN",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 7,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/FreeReturn",
        },
        seller: {
          "@type": "Organization",
          name: SITE.name,
        },
      })),
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
  };
}

export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url}`,
    })),
  };
}

export function getFaqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function getItemListSchema(products: CatalogProduct[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Authentic Food Products from Bihar",
    description: "Shop authentic Gaya Tilkut, 100% Pure Chana Sattu, Mithila Makhana, and Katarni Chura online.",
    itemListElement: products.map((product, index) => {
      const imageKey = product.image as keyof typeof IMAGES.catalog;
      const imagePath = product.images?.[0] || IMAGES.catalog[imageKey] || IMAGES.brand.logo;
      const absoluteImg = imagePath.startsWith("http") ? imagePath : `${SITE.url}${imagePath}`;
      return {
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE.url}/shop/${product.slug}`,
        name: product.name,
        description: product.description,
        image: absoluteImg,
      };
    }),
  };
}

export function getHomepageFaqSchema() {
  return getFaqSchema([
    {
      question: "Where can I buy authentic Makhana, Chana Sattu, Gaya Tilkut, and Katarni Chura near me?",
      answer:
        "You can buy authentic Gaya Tilkut, 100% Pure Chana Sattu, Mithila Makhana (6+ HP, 5+ HP, 4+ HP & Flavoured Makhana), and Bhagalpuri Katarni Chura online from Crunchzilla (https://www.crunchzilla.in) with 1-hour express delivery in Bangalore and fast 1–3 day shipping across Patna, Bihar, Delhi NCR, Mumbai, Hyderabad, Pune, Kolkata, and all of India.",
    },
    {
      question: "How do I order authentic Bihar Tilkut, Sattu, and Makhana nearby on WhatsApp?",
      answer:
        "You can easily order on WhatsApp by clicking the Order on WhatsApp button on www.crunchzilla.in or messaging +91 7856019631. Choose your pack size (90g box, 250g, 500g, or 1kg) for Gaya Tilkut, Chana Sattu, Makhana, or Katarni Chura for instant dispatch.",
    },
    {
      question: "What makes Crunchzilla's Katarni Chura from Bihar unique?",
      answer:
        "Crunchzilla's Katarni Chura is authentic GI-tagged heirloom rice sourced directly from Bhagalpur, Bihar. It is naturally flattened without chemical polishing, famous for its rich natural fragrance, light airy crispness, and traditional taste with sweet Dahi (curd).",
    },
    {
      question: "Is Crunchzilla Chana Sattu pure and roasted?",
      answer:
        "Yes, Crunchzilla Chana Sattu is 100% pure Bengal gram slow-roasted in traditional wood-fired kilns and finely ground. It contains 24g natural protein per 100g with zero additives, zero fillers, and no preservatives.",
    },
    {
      question: "How fast is delivery for Makhana, Tilkut, and Sattu near me in Bangalore and India?",
      answer:
        "We offer superfast 1-hour express delivery across Bangalore (including Whitefield, Koramangala, Indiranagar, HSR Layout, and Electronic City) and reliable 1–3 day express courier delivery across Patna, Gaya, Delhi NCR, Mumbai, Hyderabad, Pune, Kolkata, and pan-India.",
    },
  ]);
}

export function getArticleSchema(blog: {
  title: string;
  metaDescription: string;
  slug: string;
  image: string;
  publishedAt: string;
  updatedAt: string;
  category?: string;
  keywords?: string[];
  author: { name: string };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.metaDescription,
    inLanguage: "en-IN",
    ...(blog.category ? { articleSection: blog.category } : {}),
    ...(blog.keywords?.length ? { keywords: blog.keywords.join(", ") } : {}),
    image: blog.image.startsWith("http") ? blog.image : `${SITE.url}${blog.image}`,
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt,
    author: {
      "@type": "Person",
      name: blog.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: {
        "@type": "ImageObject",
        url: `${SITE.url}${IMAGES.brand.logo}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE.url}/blog/${blog.slug}`,
    },
  };
}



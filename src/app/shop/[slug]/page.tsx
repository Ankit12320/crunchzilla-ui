import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductDetailView from "@/components/shop/ProductDetailView";
import JsonLd from "@/components/seo/JsonLd";
import { IMAGES } from "@/constants/images";
import { fetchCatalog } from "@/lib/catalog";
import { getProductSchema, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo-schemas";
import { SITE } from "@/constants/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await fetchCatalog();
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export interface ProductFaq {
  question: string;
  answer: string;
}

const SEO_PRODUCT_OVERRIDES: Record<
  string,
  {
    title: string;
    description: string;
    extraKeywords: string[];
    faqs: ProductFaq[];
  }
> = {
  "katarni-chura": {
    title: "Buy Katarni Chura Online – Fragrant Bhagalpur Chura",
    description:
      "Buy authentic GI-tagged Katarni Chura from Bhagalpur, Bihar online. Renowned heirloom fragrance and feather-soft texture for Dahi-Chura and snacks. Express delivery nearby in Bangalore and all across India.",
    extraKeywords: [
      "Katarni Chura near me",
      "Chura near by",
      "Chura nearby",
      "Buy Chura online",
      "Katarni Chura online",
      "Bihar Chura",
      "Dahi Chura",
      "Bhagalpur Katarni Chura",
      "Fragrant rice flakes",
      "Buy Poha near me",
    ],
    faqs: [
      {
        question: "What makes Katarni Chura different from ordinary Poha?",
        answer:
          "Katarni Chura is pressed from GI-tagged heirloom aromatic paddy indigenous to Bhagalpur, Bihar. Unlike thick commercial poha, Katarni flakes are naturally fragrant, thin, and melt in the mouth when paired with sweet Dahi (curd) and Desi Gud.",
      },
      {
        question: "Do I need to soak or cook Katarni Chura before eating?",
        answer:
          "No cooking is required for traditional Dahi-Chura. Simply rinse with water for 15 seconds, drain, and mix with fresh curd and jaggery.",
      },
      {
        question: "How fast is delivery for Katarni Chura in Bangalore and across India?",
        answer:
          "Orders in central Bangalore arrive with express same-day / 1-hour courier options, while pan-India orders are dispatched via air courier within 24 hours.",
      },
    ],
  },
  "gaya-tilkut": {
    title: "Buy Authentic Gaya Tilkut Online – Handmade Gud Tilkut",
    description:
      "Original hand-pounded Gaya Tilkut made with slow-roasted white sesame seeds and pure unrefined sugarcane gud. Melt-in-mouth traditional Bihar delicacy. Express delivery nearby in Bangalore and pan-India.",
    extraKeywords: [
      "Gaya Tilkut near me",
      "Tilkut nearby",
      "Buy Tilkut online",
      "Gud Tilkut online",
      "Handmade Tilkut",
      "Makar Sankranti Tilkut",
      "Bihar Tilkut in Bangalore",
      "Sesame Jaggery sweet near me",
    ],
    faqs: [
      {
        question: "What makes authentic Gaya Tilkut special?",
        answer:
          "Gaya Tilkut is handcrafted by master artisans in Gaya, Bihar using slow-roasted white sesame seeds and unrefined sugarcane molasses. The rhythmic hand-pounding produces a light, flaky wafer that melts effortlessly in your mouth.",
      },
      {
        question: "How long does Gaya Tilkut stay fresh?",
        answer:
          "Stored in a dry, airtight container away from moisture, authentic Gaya Tilkut stays crisp and delicious for up to 90 days.",
      },
      {
        question: "Is this Tilkut made with refined sugar or pure gud?",
        answer:
          "This variant is made with 100% pure, unrefined sugarcane jaggery (gud) and natural cardamom, with zero refined white sugar.",
      },
    ],
  },
  "chana-sattu": {
    title: "Buy Pure Chana Sattu Powder Online – Wood-Fired Desi Sattu",
    description:
      "100% pure wood-fired roasted Bengal gram flour (Chana Sattu) with 24g protein per 100g. Pure stone-ground flour for cooling Sattu Sharbat, Litti Chokha & Parathas. Express delivery nearby in Bangalore & India.",
    extraKeywords: [
      "Chana Sattu near me",
      "Sattu nearby",
      "Buy Sattu online",
      "Pure Chana Sattu",
      "Desi Sattu Bangalore",
      "Roasted gram flour near me",
      "Sattu powder online",
      "Litti Chokha Sattu",
    ],
    faqs: [
      {
        question: "Is this 100% pure Chana Sattu or mixed with barley?",
        answer:
          "Crunchzilla Chana Sattu is 100% pure Bengal gram slow-roasted in traditional wood-fired kilns and stone-ground. It contains zero barley (jao), zero maize, and no chemical preservatives.",
      },
      {
        question: "How much protein is present in 100g of Crunchzilla Sattu?",
        answer:
          "Each 100g serving delivers 24g of high-bioavailability plant protein along with essential dietary fibre, iron, and magnesium.",
      },
      {
        question: "How do I make traditional Sattu Sharbat?",
        answer:
          "Mix 2 tablespoons of Sattu into a glass of chilled water. Stir in roasted jeera powder, black salt, a squeeze of fresh lemon, and chopped mint for an instant natural energy cooler.",
      },
    ],
  },
  "roasted-makhana": {
    title: "Buy Roasted Makhana 6+ HP Online – Jumbo Mithila Fox Nuts",
    description:
      "Buy Artisanal Super Premium Makhana 6+ HP slow-roasted in micro-batches with zero palm oil. Fluffy, snow-white, 16g plant protein superfood. Express 1-hour delivery in Bangalore and shipping across India.",
    extraKeywords: [
      "Artisanal Super Premium Makhana 6+ HP",
      "Makhana near me",
      "Makhana nearby",
      "Buy Makhana online",
      "Phool Makhana near me",
      "Mithila Makhana",
      "Jumbo Makhana 6+ HP",
      "Roasted Fox Nuts",
      "Air roasted Makhana in Bangalore",
    ],
    faqs: [
      {
        question: "What size grade is Artisanal Super Premium Makhana 6+ HP?",
        answer:
          "We sort and grade exclusively for Jumbo 6+ Hand-Picked (HP) kernels (>18mm diameter), guaranteeing fluffy, cloud-soft crunch with zero hard unpopped shells.",
      },
      {
        question: "Is this Makhana fried or roasted in palm oil?",
        answer:
          "Never. Crunchzilla Makhana is air-roasted in small batches with zero palm oil and zero chemical preservatives.",
      },
      {
        question: "Can diabetic individuals and pregnant mothers consume Makhana?",
        answer:
          "Yes. Makhana has a low glycemic index (GI) and is rich in plant protein, calcium, and magnesium, making it an ideal wholesome snack for sugar management and wellness.",
      },
    ],
  },
  "peri-peri-makhana": {
    title: "Buy Roasted Makhana 5+ HP Online – Mithila Phool Makhana",
    description:
      "Buy Artisanal Premium Makhana 5+ HP (5-Suta, 17–19mm) online. Hand-graded Mithila fox nuts air-roasted in micro-batches with zero palm oil. Express delivery in Bangalore & pan-India.",
    extraKeywords: [
      "Artisanal Premium Makhana 5+ HP",
      "Makhana 5+ HP",
      "5 Suta Makhana online",
      "Buy Roasted Makhana online",
      "Mithila Makhana near me",
      "Phool Makhana 5+ grade",
      "Air roasted Makhana",
      "Healthy roasted snacks near me",
    ],
    faqs: [
      {
        question: "What size grade is Artisanal Premium Makhana 5+ HP?",
        answer:
          "Our 5+ HP (5-Suta) Makhana consists of uniform 17–19mm hand-picked Mithila kernels, offering a light, crisp crunch ideal for everyday healthy snacking.",
      },
      {
        question: "Is this Makhana fried or roasted in palm oil?",
        answer:
          "No. Crunchzilla Artisanal Premium Makhana 5+ HP is air-roasted in small batches with zero palm oil and zero artificial preservatives.",
      },
      {
        question: "Is 5+ HP Makhana suitable for daily snacking and fasting?",
        answer:
          "Yes. With 16g natural plant protein per 100g, zero cholesterol, and a low glycemic index, it is ideal for daily snacking, fitness diets, and fasting (vrat).",
      },
    ],
  },
  "mint-makhana": {
    title: "Buy Makhana 4+ HP Online – Daily Roasted Phool Makhana",
    description:
      "Buy Artisanal Normal Makhana 4+ HP (4-Suta, 14–16mm) online. Authentic Mithila lotus pops air-roasted with zero palm oil for daily snacking, fasting vrat & kheer. Express delivery in Bangalore & India.",
    extraKeywords: [
      "Artisanal Normal Makhana 4+ HP",
      "Makhana 4+ HP",
      "4 Suta Makhana online",
      "Buy Phool Makhana online",
      "Makhana near me",
      "Makhana for kheer and vrat",
      "Mithila Fox Nuts",
      "Crunchzilla Makhana 4+ HP",
    ],
    faqs: [
      {
        question: "What size grade is Artisanal Normal Makhana 4+ HP?",
        answer:
          "Our 4+ HP (4-Suta) Makhana features consistent 14–16mm Mithila kernels—the traditional household grade ideal for daily snacking, fasting (vrat), curries, and makhana kheer.",
      },
      {
        question: "Does Artisanal Normal Makhana 4+ HP contain palm oil or preservatives?",
        answer:
          "No. It is 100% pure Mithila Phool Makhana, air-roasted in micro-batches with zero palm oil and zero preservatives.",
      },
      {
        question: "What is the shelf life of Artisanal Normal Makhana 4+ HP?",
        answer:
          "Packed in barrier-sealed pouches, our roasted Makhanas stay crackling crisp for up to 6 months when stored in an airtight container.",
      },
    ],
  },
  "flavoured-makhana": {
    title: "Buy Flavoured Makhana (90g Box) – Peri Peri, Pudina & 7 Flavours",
    description:
      "Buy Crunchzilla Artisanal Flavoured Makhana (90g Box) in 7 delicious flavours: Cream & Onion, Chatkara, Salt & Pepper, Peri Peri, Pudina, Tangy Cheese & Mix Masala. Zero palm oil, air-roasted crunch.",
    extraKeywords: [
      "Flavoured Makhana",
      "Buy Flavoured Makhana online",
      "Cream and Onion Makhana",
      "Chatkara Makhana",
      "Salt and Pepper Makhana",
      "Peri Peri Makhana",
      "Pudina Makhana",
      "Tangy Cheese Makhana",
      "Mix Masala Makhana",
    ],
    faqs: [
      {
        question: "Which flavours are available in the 90g Flavoured Makhana Box?",
        answer:
          "Crunchzilla Flavoured Makhana (90g Box) is available in 7 signature flavours: Cream & Onion, Chatkara, Salt & Pepper, Peri Peri, Pudina, Tangy Cheese, and Mix Masala.",
      },
      {
        question: "Are Crunchzilla Flavoured Makhanas fried in palm oil?",
        answer:
          "Never. All 7 flavours are air-roasted in small batches with zero palm oil and zero artificial preservatives.",
      },
      {
        question: "How much does one 90g Flavoured Makhana Box cost?",
        answer:
          "Each 90g box in any of our 7 flavours is priced at ₹230, ready for express delivery in Bangalore and pan-India.",
      },
    ],
  },
  "basmati-poha": {
    title: "Buy Basmati Poha Online – Thin Flattened Bihar Chura",
    description:
      "Extra-thin aromatic Basmati Poha flattened gently from heritage grains. Ready in 5 minutes for morning breakfast and tea-time chivda. Express delivery nearby in Bangalore & India.",
    extraKeywords: [
      "Basmati Poha near me",
      "Thin Chura nearby",
      "Buy Poha online",
      "Flattened rice near me",
      "Basmati rice flakes",
    ],
    faqs: [
      {
        question: "How thin is Crunchzilla Basmati Poha?",
        answer:
          "It is pressed gently to medium-thin gauge, absorbing spices and tempering rapidly without collapsing into mush.",
      },
      {
        question: "Is this poha polished or artificially whitened?",
        answer:
          "No. Our Basmati Poha retains its natural grain hue and subtle aroma with zero chemical bleaching.",
      },
    ],
  },
  "jaggery-cubes": {
    title: "Buy Organic Desi Gud Online – Pure Sugarcane Jaggery Cubes",
    description:
      "Pure unrefined sugarcane jaggery cubes made without chemicals or artificial bleaching. Natural mineral-rich sweetener for tea and healthy desserts. Delivered nearby across India.",
    extraKeywords: [
      "Organic Jaggery near me",
      "Desi Gur nearby",
      "Buy Jaggery online",
      "Pure Gud in Bangalore",
      "Chemical free Gur",
    ],
    faqs: [
      {
        question: "Is this Jaggery chemical-free and unbleached?",
        answer:
          "Yes. We use traditional plant-based clarification (Deola bark) without sulphur, sodium hydrosulphite, or artificial coloring agents.",
      },
      {
        question: "Can I use these Jaggery Cubes in daily tea?",
        answer:
          "Yes. Since it is pure unrefined gur, add after turning off the flame or directly in black/ginger tea to prevent milk curdling.",
      },
    ],
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const products = await fetchCatalog();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested authentic Bihar food product could not be found.",
    };
  }

  const override = SEO_PRODUCT_OVERRIDES[slug];
  const title = override?.title ?? `Buy ${product.name} Online | Authentic Food Products from Bihar`;
  const description =
    override?.description ??
    `Buy authentic ${product.name} from Bihar online. ${product.description} Handcrafted, chemical-free, slow roasted. Express delivery across Bangalore, Bihar & India.`;
  const canonicalUrl = `${SITE.url}/shop/${product.slug}`;
  const imageKey = product.image as keyof typeof IMAGES.catalog;
  const primaryImagePath = product.images?.[0] ?? IMAGES.catalog[imageKey] ?? IMAGES.brand.logo;
  const absoluteImageUrl = primaryImagePath.startsWith("http")
    ? primaryImagePath
    : `${SITE.url}${primaryImagePath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    keywords: [
      ...(override?.extraKeywords ?? []),
      `Buy ${product.name} Online`,
      `${product.name} near me`,
      `${product.name} near by me`,
      `${product.name} nearby`,
      `${product.name} in Bangalore`,
      `${product.name} Bihar`,
      product.name,
      "Authentic food products from Bihar",
      "Traditional Bihar Food Products",
      "Bihar food products in Bangalore",
      product.category,
    ],
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE.brandName,
      images: [
        {
          url: absoluteImageUrl,
          alt: product.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImageUrl],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const products = await fetchCatalog();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = products.filter((p) => p.slug !== product.slug);
  const override = SEO_PRODUCT_OVERRIDES[slug];
  const faqs = override?.faqs ?? [];
  const productSchema = getProductSchema(product);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    { name: product.name, url: `/shop/${product.slug}` },
  ]);
  const faqSchema = faqs.length > 0 ? getFaqSchema(faqs) : null;

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <Header />
      <main className="flex min-h-screen w-full flex-col bg-surface">
        <ProductDetailView product={product} relatedProducts={relatedProducts} />

        {faqs.length > 0 && (
          <section
            aria-label={`${product.name} Frequently Asked Questions`}
            className="w-full bg-surface-container-low py-12 md:py-16 border-t border-surface-container"
          >
            <div className="container-page max-w-4xl space-y-6">
              <div className="text-center space-y-2">
                <span className="text-label-xs font-bold uppercase tracking-wider text-primary">
                  Got Questions?
                </span>
                <h2 className="font-display text-headline-sm sm:text-headline-md font-bold text-on-surface">
                  Frequently Asked Questions about {product.name}
                </h2>
              </div>

              <div className="space-y-4 pt-4">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-pure-parchment p-6 border border-amber-900/10 shadow-premium-sm space-y-2"
                  >
                    <h3 className="font-display text-title-md font-bold text-primary flex items-start gap-2">
                      <span className="text-secondary select-none">Q.</span>
                      <span>{faq.question}</span>
                    </h3>
                    <p className="text-body-md text-on-surface-variant leading-relaxed pl-6">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-center gap-2 text-label-sm">
                <span className="font-semibold text-primary">Explore Nutrition &amp; Buying Guides:</span>
                <Link href="/blog/what-is-makhana" className="rounded-full bg-pure-parchment border border-outline-variant px-3 py-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors">
                  What Is Makhana?
                </Link>
                <Link href="/blog/benefits-and-nutrition-of-makhana" className="rounded-full bg-pure-parchment border border-outline-variant px-3 py-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors">
                  Makhana Benefits &amp; Nutrition
                </Link>
                <Link href="/blog/peri-peri-makhana-vs-regular-makhana" className="rounded-full bg-pure-parchment border border-outline-variant px-3 py-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors">
                  Peri Peri vs Regular Makhana
                </Link>
                <Link href="/blog/makhana-wholesale-bulk-buying-guide" className="rounded-full bg-pure-parchment border border-outline-variant px-3 py-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors">
                  Makhana Wholesale &amp; Bulk Guide
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}


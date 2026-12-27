// Static marketing copy for the home page.

export type Tone = "primary" | "secondary" | "tangerine" | "amber" | "forest";

export const TRUST_ITEMS = [
  { icon: "local_shipping", label: "Fast Pan-India Dispatch" },
  { icon: "psychiatry", label: "100% Homemade Taste" },
  { icon: "eco", label: "Zero Preservatives & Palm Oil" },
] as const;

export const HERO_VALUE_PILLS: { icon: string; label: string; tone: Tone }[] = [
  { icon: "temp_preferences_custom", label: "Rooted in Tradition", tone: "primary" },
  { icon: "spa", label: "Naturally Nutritious", tone: "secondary" },
  { icon: "restaurant_menu", label: "Wholesome & Versatile", tone: "tangerine" },
  { icon: "check_circle", label: "Pure & Honest", tone: "secondary" },
];

export const HERO_CUSTOMER_INITIALS = ["AK", "GD", "VA"] as const;

export const BRAND_PILLARS: {
  icon: string;
  title: string;
  description: string;
  iconTone: Tone;
  titleTone: Tone;
}[] = [
  {
    icon: "ramen_dining",
    title: "Rooted in Tradition",
    description:
      "Authentic Indian staples like Tilkut, Sattu, Poha, and Jaggery crafted with regional mastery.",
    iconTone: "primary",
    titleTone: "primary",
  },
  {
    icon: "fitness_center",
    title: "Naturally Nutritious",
    description:
      "Rich in protein, fiber, and essential minerals naturally present in native seeds and pulses to fuel daily vitality.",
    iconTone: "secondary",
    titleTone: "secondary",
  },
  {
    icon: "local_cafe",
    title: "Wholesome & Versatile",
    description:
      "From tea-time snacking on roasted Makhana to nutritious powerhouse meals made with Sattu and Katarni Poha.",
    iconTone: "amber",
    titleTone: "primary",
  },
  {
    icon: "clean_hands",
    title: "Pure & Honest",
    description:
      "Made with simple, clean pantry ingredients — nothing artificial, no palm oil, and zero synthetic fillers.",
    iconTone: "forest",
    titleTone: "secondary",
  },
];

export const MAKHANA_STATS: { value: string; label: string; tone: Tone }[] = [
  { value: "9.7g", label: "High Protein", tone: "primary" },
  { value: "60mg", label: "Calcium Rich", tone: "secondary" },
  { value: "100%", label: "Gluten-Free", tone: "amber" },
  { value: "0%", label: "Cholesterol", tone: "forest" },
];

export const TONE_TEXT: Record<Tone, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  tangerine: "text-spiced-tangerine",
  amber: "text-warm-amber",
  forest: "text-botanical-forest",
};

export const TONE_SOFT_BG: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  tangerine: "bg-spiced-tangerine/10 text-spiced-tangerine",
  amber: "bg-warm-amber/10 text-warm-amber",
  forest: "bg-botanical-forest/10 text-botanical-forest",
};

export const CHRISTMAS_OFFER_INTERVAL_MS = 10000;

export const CHRISTMAS_OFFER_SLIDES = [
  {
    slug: "gaya-tilkut",
    shortLabel: "Gaya Tilkut",
    badge: "Merry Christmas Special",
    seasonTag: "Winter Festive Batch",
    eyebrow: "Handcrafted in Gaya • Festive Gifting",
    greeting: "Merry Christmas from Crunchzilla",
    heading: "Christmas Gaya Tilkut Special",
    subtitle:
      "Celebrate winter warmth with hand-pounded roasted white sesame & pure organic gud (jaggery) Tilkut — freshly packed for Christmas gifting and family gatherings.",
    imageKey: "christmasTilkut",
    imageAlt:
      "Authentic handmade Gaya Tilkut stacked on a dark terracotta plate with roasted sesame seeds, organic jaggery chunks, pine sprigs, cinnamon, and warm Christmas lights",
    imageCaptionTop: "Fresh Winter Batch",
    imageCaptionBottom: "100% Pure Sesame & Gud",
    perks: [
      { icon: "eco", label: "Zero Refined Sugar & Preservatives" },
      { icon: "local_shipping", label: "Free Delivery on Both Packs" },
      { icon: "card_giftcard", label: "Perfect for Christmas Gifting" },
    ],
    whatsappMessage:
      "Merry Christmas Crunchzilla! I would like to order the Christmas Special Gaya Tilkut (Handmade Gud).",
  },
  {
    slug: "roasted-makhana",
    shortLabel: "Mithila Makhana",
    badge: "Christmas Superfood Pick",
    seasonTag: "Jumbo 6+ HP Grade",
    eyebrow: "Mithila Origin • Hand-Harvested",
    greeting: "Merry Christmas from Crunchzilla",
    heading: "Artisanal Mithila Makhana",
    subtitle:
      "Slow air-roasted jumbo 6+ HP lotus pops crafted with zero palm oil — light, crunchy, and protein-rich for guilt-free winter tea-time snacking and gifting.",
    imageKey: "makhanaPackets",
    imageAlt:
      "Crunchzilla real Mithila Makhana foxnuts pouches served alongside a plate and bowl of jumbo lotus pops",
    imageCaptionTop: "100% Air Roasted",
    imageCaptionBottom: "16g Protein / 100g",
    perks: [
      { icon: "verified", label: "Jumbo 6-Suta Hand-Picked Grade" },
      { icon: "local_fire_department", label: "Zero Palm Oil & Gluten-Free" },
      { icon: "local_shipping", label: "Free Delivery on Both Packs" },
    ],
    whatsappMessage:
      "Merry Christmas Crunchzilla! I would like to order Artisanal Super Premium Makhana 6+ HP.",
  },
  {
    slug: "katarni-chura",
    shortLabel: "Katarni Chura",
    badge: "Festive Heritage Grain",
    seasonTag: "Bhagalpur GI Tagged",
    eyebrow: "Bhagalpur Heritage • Aromatic Chura",
    greeting: "Merry Christmas from Crunchzilla",
    heading: "Artisanal Katarni Chura",
    subtitle:
      "Indigenous GI-tagged Katarni flattened rice known for its natural aroma and feather-soft bite — perfect for traditional Dahi-Chura breakfasts and winter snacks.",
    imageKey: "katarniChura",
    imageAlt:
      "Crunchzilla fresh sealed packs of authentic aromatic Katarni Chura from Bhagalpur",
    imageCaptionTop: "GI Tagged Aroma",
    imageCaptionBottom: "Naturally Flattened Rice",
    perks: [
      { icon: "verified", label: "Authentic Bhagalpur Katarni Grain" },
      { icon: "eco", label: "Chemical-Free & Unpolished" },
      { icon: "inventory_2", label: "Freshly Sealed for Crispness" },
    ],
    whatsappMessage:
      "Merry Christmas Crunchzilla! I would like to order Artisanal Katarni Chura.",
  },
] as const;

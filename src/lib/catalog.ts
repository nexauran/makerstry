export const MARKETPLACE_CATEGORIES = [
  "All",
  "Art & Painting",
  "Stationery",
  "DIY Kits",
  "Frames & Decor",
  "Crochet & Yarn",
  "Gift & Packaging",
] as const;

export type ProductItem = {
  id: number;
  slug: string;
  title: string;
  category: string;
  price: number;
  image: string;
  badge: string;
  description: string;
  highlights: string[];
};

export const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: 1,
    slug: "master-artist-bristle-brush-set",
    title: "Master Artist Bristle Brush Set",
    category: "Art & Painting",
    price: 649,
    image: "/products/product-1.png",
    badge: "Bestseller",
    description:
      "Hand-balanced studio brushes crafted for acrylics, gouache, and heavy-body textures with smooth spring and crisp edges.",
    highlights: [
      "10-piece assorted flat, round, and filbert shapes",
      "Anti-shedding ferrules with matte hardwood handles",
      "Includes breathable canvas roll pouch",
    ],
  },
  {
    id: 2,
    slug: "espresso-linen-hardbound-journal",
    title: "Espresso Linen Hardbound Journal",
    category: "Stationery",
    price: 499,
    image: "/products/product-2.webp",
    badge: "180 GSM",
    description:
      "Lay-flat linen-bound sketchbook with acid-free 180 GSM cold-press paper suited for ink, watercolor washes, and daily notes.",
    highlights: [
      "160 pages of 180 GSM archival cream paper",
      "180° lay-flat Smyth-sewn binding",
      "Woven espresso linen cover with ribbon marker",
    ],
  },
  {
    id: 3,
    slug: "slow-craft-macrame-diy-kit",
    title: "Slow-Craft Macrame DIY Kit",
    category: "DIY Kits",
    price: 599,
    image: "/products/product-3.png",
    badge: "Beginner",
    description:
      "Everything you need to knot a textured wall hanging over a relaxing weekend, complete with illustrated step-by-step cards.",
    highlights: [
      "50m natural 4mm combed cotton macramé cord",
      "Sanded beechwood dowel & brass hanging ring",
      "Illustrated knot guide for 3 core patterns",
    ],
  },
  {
    id: 4,
    slug: "botanical-brass-wax-seal-kit",
    title: "Botanical Brass Wax Seal Kit",
    category: "Gift & Packaging",
    price: 799,
    image: "/products/product-4.png",
    badge: "Gift Ready",
    description:
      "Solid engraved brass stamp head paired with a turned hardwood handle, melting spoon, and rich botanical sealing wax beads.",
    highlights: [
      "30mm CNC-engraved botanical brass stamp",
      "120 matte terracotta & cream wax beads",
      "Rosewood handle + brass pouring spoon",
    ],
  },
  {
    id: 5,
    slug: "solid-teak-studio-frame-a4",
    title: "Solid Teak Studio Frame (A4)",
    category: "Frames & Decor",
    price: 899,
    image: "/products/product-5.png",
    badge: "Handcrafted",
    description:
      "Warm seasoned teak wood frame with precision mitered corners, acid-free mat board, and crystal-clear anti-glare acrylic.",
    highlights: [
      "Kiln-dried solid teak with hand-rubbed oil finish",
      "Fits A4 prints with removable ivory mat board",
      "Ready for both portrait and landscape wall hanging",
    ],
  },
  {
    id: 6,
    slug: "combed-cotton-crochet-yarn-pack",
    title: "Combed Cotton Crochet Yarn Pack",
    category: "Crochet & Yarn",
    price: 549,
    image: "/products/product-6.png",
    badge: "6 Shades",
    description:
      "Soft, low-split combed cotton yarn curated in a harmonious studio palette for coasters, totes, and textured home accents.",
    highlights: [
      "6 × 50g skeins in curated earth & sky tones",
      "4-ply breathable 100% combed cotton",
      "Recommended 3.5mm–4.5mm crochet hook",
    ],
  },
  {
    id: 7,
    slug: "gouache-pigment-studio-set",
    title: "Gouache Pigment Studio Set",
    category: "Art & Painting",
    price: 749,
    image: "/products/product-7.png",
    badge: "Rich Matte",
    description:
      "High-opacity designer gouache pigments that dry to a velvety matte finish without chalkiness, ideal for layering and illustration.",
    highlights: [
      "18 × 12ml rich, re-wettable matte pigment tubes",
      "High lightfastness with smooth flat coverage",
      "Includes mixing tray & swatch card",
    ],
  },
  {
    id: 8,
    slug: "archival-sketchbook-and-fineliners",
    title: "Archival Sketchbook & Fineliners",
    category: "Stationery",
    price: 449,
    image: "/products/product-8.png",
    badge: "Studio Pick",
    description:
      "A crisp urban sketching duo pairing waterproof pigment fineliners with smooth toothy paper that resists feathering.",
    highlights: [
      "4 waterproof archival fineliners (0.1, 0.3, 0.5, Brush)",
      "A5 heavyweight 160 GSM sketch pad",
      "Smudge-resistant ink safe for watercolor overlays",
    ],
  },
];

export type ReelItem = {
  id: number;
  slug: string;
  handle: string;
  tag: string;
  duration: string;
  title: string;
  likes: string;
  comments: string;
  views: string;
  audio: string;
  image: string;
  description: string;
  steps: string[];
  featuredProductSlug: string;
  requiredProductSlugs?: string[];
  videoUrl?: string;
  instagramUrl?: string;
};

export const REEL_PREVIEWS: ReelItem[] = [
  {
    id: 1,
    slug: "layering-matte-gouache",
    handle: "@makersark.in",
    tag: "Gouache Reel",
    duration: "0:32",
    title: "Layering matte gouache without muddy blends",
    likes: "2.4K",
    comments: "84",
    views: "18.2K",
    audio: "Studio Morning · Original Audio",
    image: "/hero/hero-bg-7.jpg",
    description:
      "Learn how to control water-to-pigment ratios so each new gouache layer sits cleanly on top of the base coat without lifting.",
    steps: [
      "Start with a thin, tea-consistency wash for your base layer.",
      "Let the paper dry completely to a matte finish before layering.",
      "Load creamy, butter-consistency pigment for crisp top highlights.",
    ],
    featuredProductSlug: "gouache-pigment-studio-set",
    instagramUrl: "https://www.instagram.com/reel/C32HI-Hpza_/",
  },
  {
    id: 2,
    slug: "gallery-style-mat-board-teak-frame",
    handle: "@makersark.in",
    tag: "Framing",
    duration: "0:28",
    title: "Gallery-style mat board & teak frame pairing",
    likes: "1.9K",
    comments: "62",
    views: "14.1K",
    audio: "Warm Sunlight · Makers Ark",
    image: "/hero/hero-bg-5.jpg",
    description:
      "Give handmade prints and sketches gallery-level breathing room using warm ivory mat boards and natural solid teak frames.",
    steps: [
      "Leave at least 4–5 cm of mat border around small artwork.",
      "Use acid-free archival corners instead of direct tape.",
      "Hang away from harsh direct afternoon sun to preserve pigments.",
    ],
    featuredProductSlug: "solid-teak-studio-frame-a4",
    instagramUrl: "https://www.instagram.com/reel/DXmEALWDLTI/",
  },
  {
    id: 3,
    slug: "3-beginner-macrame-knots",
    handle: "@makersark.in",
    tag: "Weekend DIY",
    duration: "0:45",
    title: "3 beginner macramé knots in 45 seconds",
    likes: "3.1K",
    comments: "119",
    views: "24.8K",
    audio: "Slow Craft Beats · Original",
    image: "/hero/hero-bg-4.jpg",
    description:
      "Master the Lark's Head, Square Knot, and Spiral Stitch—the only three knots you need to create your first wall hanging.",
    steps: [
      "Anchor your cords to the dowel using clean Lark's Head knots.",
      "Alternate left-over-right and right-over-left for flat Square Knots.",
      "Repeat one side only to create a natural Spiral Stitch twist.",
    ],
    featuredProductSlug: "slow-craft-macrame-diy-kit",
    instagramUrl: "https://www.instagram.com/reel/DfD68lvvWn1/",
  },
  {
    id: 4,
    slug: "botanical-brass-wax-seals",
    handle: "@makersark.in",
    tag: "Gift Craft",
    duration: "0:24",
    title: "Pouring clean botanical brass wax seals",
    likes: "2.8K",
    comments: "95",
    views: "21.0K",
    audio: "Paper & Wax · Makers Ark",
    image: "/hero/hero-bg-9.jpg",
    description:
      "Get crisp, centered wax seals with smooth edges every single time using low-heat melting and a chilled brass stamp.",
    steps: [
      "Melt 3–4 wax beads slowly until smooth without bubbling.",
      "Pour in a steady circular puddle onto heavyweight paper.",
      "Press the chilled brass stamp straight down for 10 seconds before lifting.",
    ],
    featuredProductSlug: "botanical-brass-wax-seal-kit",
    instagramUrl: "https://www.instagram.com/reel/DfemBZ6pYpu/",
  },
];

export function getProductBySlug(slug: string): ProductItem | undefined {
  return FEATURED_PRODUCTS.find((p) => p.slug === slug);
}

export function getReelBySlug(slug: string): ReelItem | undefined {
  return REEL_PREVIEWS.find((r) => r.slug === slug);
}

export type IdeaItem = {
  id: number;
  slug: string;
  tag: string;
  title: string;
  meta: string;
  image: string;
  href: string;
  description: string;
  steps: string[];
  featuredProductSlug: string;
  requiredProductSlugs?: string[];
  videoUrl?: string;
  instagramUrl?: string;
};

export const CURATED_IDEAS: IdeaItem[] = [
  {
    id: 1,
    slug: "gouache-botanical-study",
    tag: "Art & Painting",
    title: "Gouache Botanical Study",
    meta: "15 min · Beginner",
    image: "/hero/hero-bg-1.jpg",
    href: "/discover/gouache-botanical-study",
    description:
      "Paint crisp, velvety botanical leaves on 300 GSM cotton paper using layered matte gouache without muddy edges.",
    steps: [
      "Sketch light stem guidelines with an HB pencil on textured archival paper.",
      "Block in translucent leaf silhouettes using a damp filbert brush.",
      "Add opaque creamy highlights and fine veins once the base layer dries matte.",
    ],
    featuredProductSlug: "gouache-pigment-studio-set",
  },
  {
    id: 2,
    slug: "gallery-wall-framing",
    tag: "Frames & Decor",
    title: "Gallery Wall Framing",
    meta: "25 min · Home Decor",
    image: "/hero/hero-bg-5.jpg",
    href: "/discover/gallery-wall-framing",
    description:
      "Compose a balanced, museum-grade wall layout pairing warm ivory mat boards with natural solid teak frames.",
    steps: [
      "Arrange your prints on the floor first to lock spacing (5–6 cm between frames).",
      "Center each artwork behind an acid-free ivory mat board for breathing room.",
      "Mount the anchor A4 teak frame at eye level and build outward symmetrically.",
    ],
    featuredProductSlug: "solid-teak-studio-frame-a4",
  },
  {
    id: 3,
    slug: "botanical-wax-seals",
    tag: "Gift Craft",
    title: "Botanical Wax Seals",
    meta: "10 min · Packaging",
    image: "/hero/hero-bg-3.jpg",
    href: "/discover/botanical-wax-seals",
    description:
      "Elevate handmade letters and gift wraps with smooth, bubble-free brass wax seals accented by dried florals.",
    steps: [
      "Melt 3–4 sealing wax beads slowly over low heat until silky.",
      "Pour a steady circular pool onto deckle-edge paper or folded ribbon.",
      "Press the chilled brass stamp straight down for 10 seconds before lifting.",
    ],
    featuredProductSlug: "botanical-brass-wax-seal-kit",
  },
  {
    id: 4,
    slug: "chunky-studio-tote",
    tag: "Crochet & Yarn",
    title: "Chunky Studio Tote",
    meta: "45 min · Weekend DIY",
    image: "/hero/hero-bg-8.jpg",
    href: "/discover/chunky-studio-tote",
    description:
      "Crochet a structured everyday market and studio tote using soft, zero-split combed cotton yarn.",
    steps: [
      "Chain a sturdy oval base using a 6mm hook with tight single-crochet stitches.",
      "Work upward in continuous rounds of half-double crochet for clean texture.",
      "Finish with reinforced wide shoulder straps and weave in ends neatly.",
    ],
    featuredProductSlug: "combed-cotton-crochet-yarn-pack",
  },
  {
    id: 5,
    slug: "linen-desk-flatlay",
    tag: "Stationery",
    title: "Linen Desk Flatlay",
    meta: "12 min · Journaling",
    image: "/hero/hero-bg-2.jpg",
    href: "/discover/linen-desk-flatlay",
    description:
      "Set up an intentional daily journaling ritual with lay-flat 180 GSM linen notebooks and brass desk tools.",
    steps: [
      "Open your hardbound linen journal flat and anchor corners with brass clips.",
      "Swatches & headers: test your fineliner and gouache palette on a margin strip.",
      "Keep dried botanicals and washi tape beside your desk for quick spreads.",
    ],
    featuredProductSlug: "espresso-linen-hardbound-journal",
  },
  {
    id: 6,
    slug: "pressed-flower-bookmark",
    tag: "DIY Kits",
    title: "Pressed Flower Bookmark",
    meta: "20 min · Easy",
    image: "/hero/hero-bg-4.jpg",
    href: "/discover/pressed-flower-bookmark",
    description:
      "Turn dried garden petals and heavyweight cotton strips into tactile keepsake bookmarks and gift tags.",
    steps: [
      "Trim 300 GSM paper into 5 × 15 cm strips with clean or deckled edges.",
      "Arrange pressed petals with tweezers and secure with tiny dots of archival glue.",
      "Punch a neat top eyelet and thread through natural cotton macramé cord.",
    ],
    featuredProductSlug: "slow-craft-macrame-diy-kit",
  },
  {
    id: 7,
    slug: "warm-earth-palette-mix",
    tag: "Art & Painting",
    title: "Warm Earth Palette Mix",
    meta: "18 min · Color Study",
    image: "/hero/hero-bg-6.jpg",
    href: "/discover/warm-earth-palette-mix",
    description:
      "Mix cohesive espresso, ochre, terracotta, and dusty sky tones from just five studio pigment tubes.",
    steps: [
      "Squeeze pea-sized dots of burnt umber, ochre, ultramarine, and titanium white.",
      "Mix warm neutrals by blending burnt umber with a touch of ultramarine blue.",
      "Swatch each tone on a gridded card to reference in future paintings.",
    ],
    featuredProductSlug: "master-artist-bristle-brush-set",
  },
  {
    id: 8,
    slug: "calm-morning-desk",
    tag: "Studio Setup",
    title: "Calm Morning Desk",
    meta: "Moodboard · Inspiration",
    image: "/hero/hero-bg-9.jpg",
    href: "/discover/calm-morning-desk",
    description:
      "Design a clutter-free creative corner with warm linen textures, natural light, and tactile tools within reach.",
    steps: [
      "Clear your primary workspace down to one sketchbook, pen, and ceramic dish.",
      "Position your desk near side-window light to bring out paper grain and texture.",
      "Store extra brushes and inks in a single tray so starting takes 10 seconds.",
    ],
    featuredProductSlug: "archival-sketchbook-fineliners",
  },
];

export function getIdeaBySlug(slug: string): IdeaItem | undefined {
  return CURATED_IDEAS.find((idea) => idea.slug === slug);
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];

  image: string;
  featuredImage: string;

  category: string;
  tags: string[];

  author: string;

  date: string;
  readingTime: string;

  featured: boolean;
  relatedLinks?: {
    href: string;
    label: string;
  }[];
}

export const articles: Article[] = [
  {
    slug: "the-art-of-choosing-your-first-luxury-watch",

    title: "The Art of Choosing Your First Luxury Watch",

    excerpt:
      "Selecting your first luxury watch is more than a purchase—it's the beginning of a lifelong appreciation for craftsmanship and timeless design.",

    content: [
      "Buying your first luxury watch is a milestone. It represents your appreciation for quality, craftsmanship, and timeless style.",

      "Rather than chasing trends, choose a watch that complements your lifestyle and reflects your personality.",

      "Focus on versatile designs, reliable movements, premium materials, and a style you'll enjoy wearing for many years.",

      "A well-chosen timepiece becomes part of your story and often marks important moments throughout your life."
    ],

    image: "/images/articles/first-watch-thumb.jpg",

    featuredImage: "/images/articles/first-watch.jpg",

    category: "Buying Guide",

    tags: ["Luxury", "Buying Guide", "Beginner"],

    author: "Imperial US",

    date: "June 2026",

    readingTime: "6 min read",

    featured: true
  },

  {
    slug: "corporate-gifts-for-employees-and-clients-in-pakistan",
    title: "Corporate Gifts for Employees and Clients in Pakistan",
    excerpt:
      "Explore corporate gift ideas for employees and clients in Pakistan, with bulk ordering and gift wrapping available from Imperial US.",
    content: [
      "A thoughtful corporate gift can recognize an employee's contribution, mark a professional milestone, or thank a client. Choose something practical that suits the recipient's personal style rather than a gift that feels generic.",
      "Watches, leather belts, and sunglasses are useful men's accessories to consider for business gifting. A versatile design can work across professional and everyday settings.",
      "For a group order, first decide who will receive the gifts and what styles are appropriate for them. Check current product availability and contact Imperial US to discuss the items and quantities you have in mind.",
      "Imperial US accepts bulk orders and offers gift wrapping. Contact the team to confirm available options and timing before placing a corporate order.",
    ],
    image: "/images/collections/executive/banner.png",
    featuredImage: "/images/collections/executive/banner.png",
    category: "Gifting",
    tags: ["Corporate Gifts", "Bulk Orders", "Pakistan"],
    author: "Imperial US",
    date: "December 2026",
    readingTime: "4 min read",
    featured: false,
    relatedLinks: [
      {
        href: "/products/list/watch",
        label: "Browse men's watches",
      },
      {
        href: "/contact",
        label: "Ask about a corporate order",
      },
    ],
  },
  {
    slug: "birthday-gift-ideas-for-men-in-pakistan",
    title: "Birthday Gift Ideas for Men in Pakistan",
    excerpt:
      "Find a considered birthday gift for him in Pakistan, from watches and belts to sunglasses suited to his personal style.",
    content: [
      "When choosing a birthday gift for a man, start with how he dresses and what he wears most often. A useful accessory can feel personal when it complements his everyday style.",
      "A watch can suit someone who enjoys a classic finishing touch, while a leather belt can be a practical choice for both formal and casual outfits. Sunglasses are another option for someone who likes accessories with a more relaxed feel.",
      "If you are unsure which style to choose, think about the colours and accessories he already wears. A simple, versatile design is often easier to pair with different outfits.",
      "Imperial US offers gift wrapping. Check product availability and contact the team if you would like to confirm gift-wrapping options before ordering.",
    ],
    image: "/images/collections/signature/banner.png",
    featuredImage: "/images/collections/signature/banner.png",
    category: "Gifting",
    tags: ["Birthday Gifts", "Gifts for Men", "Pakistan"],
    author: "Imperial US",
    date: "December 2026",
    readingTime: "4 min read",
    featured: false,
    relatedLinks: [
      {
        href: "/products/list/watch",
        label: "Explore watches",
      },
      {
        href: "/products/list/belt",
        label: "Explore leather belts",
      },
      {
        href: "/products/list/sunglasses",
        label: "Explore sunglasses",
      },
    ],
  },
  {
    slug: "promotion-gifts-for-men-in-pakistan",
    title: "Promotion Gifts for Men in Pakistan",
    excerpt:
      "Mark a career milestone with a promotion gift for him, chosen to suit his workwear and personal style.",
    content: [
      "A promotion is a meaningful career milestone. A gift can recognize the effort behind it and celebrate the next chapter without needing to be extravagant.",
      "For a man who wears formal or business-casual outfits, a watch or leather belt can be a considered choice. Sunglasses may suit someone whose style is more relaxed outside the office.",
      "Use the recipient's existing wardrobe as a guide. Consider the colours and accessories he prefers, and choose a piece that feels appropriate for both work and everyday wear.",
      "Imperial US offers watches, leather belts, and sunglasses, along with gift wrapping. Contact the team to check the available options before ordering.",
    ],
    image: "/images/collections/classic/banner.png",
    featuredImage: "/images/collections/classic/banner.png",
    category: "Gifting",
    tags: ["Promotion Gifts", "Career Milestones", "Pakistan"],
    author: "Imperial US",
    date: "December 2026",
    readingTime: "3 min read",
    featured: false,
    relatedLinks: [
      {
        href: "/products/list/watch",
        label: "Explore watches",
      },
      {
        href: "/products/list/belt",
        label: "Explore leather belts",
      },
    ],
  },
  {
    slug: "nikah-and-wedding-gifts-for-the-groom-in-pakistan",
    title: "Nikah and Wedding Gifts for the Groom in Pakistan",
    excerpt:
      "Explore thoughtful Nikah and wedding gift ideas for the groom, from timeless accessories to pieces for everyday style.",
    content: [
      "A Nikah or wedding is a special occasion for the couple and their families. When choosing a gift for the groom, consider something that reflects his personal style and can be enjoyed beyond the day itself.",
      "A watch can make a memorable occasion gift for someone who appreciates classic accessories. A leather belt may suit a groom who prefers practical pieces, while sunglasses can be a relaxed option for everyday wear.",
      "If you are choosing a gift as a family member or friend, think about what the groom already wears and whether the piece will fit his usual style. A versatile design can be easier to wear after the celebration.",
      "Imperial US offers gift wrapping for occasion orders. Check product availability and contact the team to confirm options before ordering.",
    ],
    image: "/images/collections/executive/banner.png",
    featuredImage: "/images/collections/executive/banner.png",
    category: "Gifting",
    tags: ["Nikah Gifts", "Wedding Gifts", "Groom Gifts", "Pakistan"],
    author: "Imperial US",
    date: "December 2026",
    readingTime: "4 min read",
    featured: false,
    relatedLinks: [
      {
        href: "/products/list/watch",
        label: "Explore watches",
      },
      {
        href: "/products/list/belt",
        label: "Explore leather belts",
      },
    ],
  },
  {
    slug: "how-to-match-your-watch-with-every-outfit",

    title: "How to Match Your Watch with Every Outfit",

    excerpt:
      "Discover how the right watch complements both formal tailoring and everyday casual wear.",

    content: [
      "Your watch should complement your outfit instead of competing with it.",

      "Silver watches pair beautifully with navy, grey, and black tailoring, while darker dials create stronger contrast for evening occasions.",

      "Leather straps bring warmth and elegance, whereas stainless steel bracelets offer versatility."
    ],

    image: "/images/articles/outfit-thumb.jpg",

    featuredImage: "/images/articles/outfit.jpg",

    category: "Style",

    tags: ["Style", "Fashion"],

    author: "Imperial US",

    date: "June 2026",

    readingTime: "5 min read",

    featured: false
  },

  {
    slug: "what-makes-a-great-timepiece",

    title: "What Makes a Great Timepiece?",

    excerpt:
      "Explore the details that separate an exceptional watch from an ordinary one.",

    content: [
      "Great watches combine timeless design with dependable engineering.",

      "Attention to detail—from dial finishing to bracelet construction—defines long-term quality.",

      "While movements matter, thoughtful design and everyday comfort are equally important."
    ],

    image: "/images/articles/timepiece-thumb.jpg",

    featuredImage: "/images/articles/timepiece.jpg",

    category: "Craftsmanship",

    tags: ["Craftsmanship"],

    author: "Imperial US",

    date: "May 2026",

    readingTime: "7 min read",

    featured: false
  },

  {
    slug: "why-every-gentleman-should-own-a-dress-watch",

    title: "Why Every Gentleman Should Own a Dress Watch",

    excerpt:
      "A timeless dress watch remains one of the most versatile accessories a gentleman can own.",

    content: [
      "Minimalism never goes out of style.",

      "A refined dress watch elevates formal occasions while remaining elegant enough for everyday wear.",

      "Its versatility makes it an essential part of any modern wardrobe."
    ],

    image: "/images/articles/dress-watch-thumb.jpg",

    featuredImage: "/images/articles/dress-watch.jpg",

    category: "Lifestyle",

    tags: ["Lifestyle"],

    author: "Imperial US",

    date: "May 2026",

    readingTime: "4 min read",

    featured: false
  },

  {
    slug: "7-tips-to-keep-your-watch-looking-new",

    title: "7 Tips to Keep Your Watch Looking New",

    excerpt:
      "Simple habits that help preserve the beauty and longevity of your timepiece.",

    content: [
      "Clean your watch regularly with a microfiber cloth.",

      "Avoid exposing it to unnecessary impacts or harsh chemicals.",

      "Store it properly when not in use and service it when recommended."
    ],

    image: "/images/articles/watch-care-thumb.jpg",

    featuredImage: "/images/articles/watch-care.jpg",

    category: "Watch Care",

    tags: ["Care"],

    author: "Imperial US",

    date: "April 2026",

    readingTime: "5 min read",

    featured: false
  },

  {
    slug: "the-philosophy-behind-imperial-us",

    title: "The Philosophy Behind Imperial US",

    excerpt:
      "Discover the inspiration behind the Imperial US brand and the values that shape every collection.",

    content: [
      "Imperial US was created for gentlemen who appreciate timeless elegance and quiet confidence.",

      "Our philosophy centers on ambition, discipline, craftsmanship, and enduring design.",

      "Every collection reflects these values while remaining accessible to modern professionals."
    ],

    image: "/images/articles/philosophy-thumb.jpg",

    featuredImage: "/images/articles/philosophy.jpg",

    category: "Behind the Brand",

    tags: ["Brand", "Philosophy"],

    author: "Imperial US",

    date: "April 2026",

    readingTime: "5 min read",

    featured: false
  }
];
export const collectionLinks = [
  {
    label: "Signature",
    href: "/collections/signature",
  },
  {
    label: "Classic",
    href: "/collections/classic",
  },
  {
    label: "Executive",
    href: "/collections/executive",
  },
];

export const navigation = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Collections",
    dropdown: collectionLinks,
  },
  {
    label: "Products",
    dropdown: [
      {
        label: "Leather Belts",
        href: "/products/list/belt",
      },
      {
        label: "Wrist Watches",
        href: "/products/list/watch",
      },
    ],
  },
  {
    label: "About",
    href: "/about",
  },
  {
    label: "Support",
    dropdown: [
      {
        label: "Contact",
        href: "/contact",
      },
    ],
  },
];
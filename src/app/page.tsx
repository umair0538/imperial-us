import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import CollectionBanner from "@/components/home/CollectionBanner";
import Philosophy from "@/components/home/Philosophy";
import Newsletter from "@/components/home/Newsletter";
import ProductCategories from "@/components/home/ProductCategories";
import FeaturedProducts from "@/components/home/FeaturedProducts";

export const metadata: Metadata = {
  title: {
    absolute: "Imperial US | Luxury Men's Leather Belts, Watches & Sunglasses",
  },
  description:
    "Shop handcrafted top-grain cowhide ratchet belts, Japanese-movement watches & navigator sunglasses by Imperial US. Fast shipping across Pakistan",
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <CollectionBanner image="/images/collections/signature/banner.png" title="Signature Collection" href="/collections/signature" />
      <FeaturedProducts />
      <CollectionBanner image="/images/collections/classic/banner.png" title="Classic Collection" href="/collections/classic" />
      <ProductCategories />
      <CollectionBanner image="/images/collections/executive/banner.png" title="Executive Collection" href="/collections/executive" />
      <Philosophy />
      <Newsletter/>
    </>
  );
}
import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import Philosophy from "@/components/about/Philosophy";
import Standards from "@/components/about/Standards";
import ClosingCTA from "@/components/about/ClosingCTA";
import { createPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Learn about Imperial US and the design philosophy behind our watches, sunglasses, and leather goods.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <OurStory />
      <Philosophy />
      <Standards />
      <ClosingCTA />
    </main>
  );
}
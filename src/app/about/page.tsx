import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import Philosophy from "@/components/about/Philosophy";
import Standards from "@/components/about/Standards";
import ClosingCTA from "@/components/about/ClosingCTA";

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
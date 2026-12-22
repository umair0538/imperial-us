import JournalHero from "@/components/journal/JournalHero";
import FeaturedArticle from "@/components/journal/FeaturedArticle";
import ArticleGrid from "@/components/journal/ArticleGrid";
import Newsletter from "@/components/journal/Newsletter";
import { createPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = createPageMetadata({
  title: "Journal",
  description:
    "Read Imperial US guides and stories on watches, personal style, craftsmanship, and care.",
  path: "/journal",
});

export default function JournalPage() {
  return (
    <main>
      <JournalHero />
      <FeaturedArticle />
      <ArticleGrid />
      <Newsletter />
    </main>
  );
}
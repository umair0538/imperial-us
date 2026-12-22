import { notFound } from "next/navigation";

import { articles } from "@/data/articles";
import { createPageMetadata } from "@/lib/seo/page-metadata";

import ArticleHero from "@/components/journal/ArticleHero";
import ArticleContent from "@/components/journal/ArticleContent";
import RelatedArticles from "@/components/journal/RelatedArticles";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  return createPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/journal/${article.slug}`,
    image: article.featuredImage,
    type: "article",
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const article = articles.find(
    (item) => item.slug === slug
  );

  if (!article) {
    notFound();
  }

  const relatedArticles = articles
    .filter(
      (item) =>
        item.category === article.category &&
        item.slug !== article.slug
    )
    .slice(0, 3);

  return (
    <main>
      <ArticleHero article={article} />

      <ArticleContent article={article} />

      <RelatedArticles articles={relatedArticles} />
    </main>
  );
}
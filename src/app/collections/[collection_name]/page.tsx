import { notFound } from "next/navigation";
import { CatalogueService } from "@/lib/services/catalogue.service";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import CollectionHero from "@/components/collections/CollectionHero";
import CollectionProducts from "@/components/collections/CollectionProducts";
import CollectionIntro from "@/components/collections/CollectionIntro";

interface Props {
  params: Promise<{
    collection_name: string;
  }>;
}

export const revalidate = 300;

export async function generateMetadata({ params }: Props) {
  const { collection_name } = await params;
  const collection = await CatalogueService.getCollectionBySlug(collection_name);

  if (!collection) notFound();

  return createPageMetadata({
    title: collection.name,
    description: collection.description,
    path: `/collections/${collection.slug}`,
    image: collection.heroImage,
  });
}

export function generateStaticParams() {
  return [];
}

export default async function CollectionPage({ params }: Props) {
  const { collection_name } = await params;
  console.log(collection_name);

  const collection = await CatalogueService.getCollectionBySlug(collection_name);

  if (!collection) notFound();

  const collectionProducts = await CatalogueService.getProductsByCollectionSlug(collection.slug);

  return (
    <main>
      <CollectionHero
        imageSrc={collection.heroImage}
        alt={collection.name}
      />

      <CollectionIntro
        title={collection.title}
        description={collection.description}
      />

      <CollectionProducts
        collection={collection}
        products={collectionProducts}
      />
    </main>
  );
}

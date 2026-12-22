import type { Metadata } from "next";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  absoluteTitle?: string;
}

export function createPageMetadata({
  title,
  description,
  path,
  image = "/images/collections/signature/banner.png",
  type = "website",
  absoluteTitle,
}: PageMetadataOptions): Metadata {
  const socialTitle = absoluteTitle ?? `${title} | Imperial US`;

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      siteName: "Imperial US",
      title: socialTitle,
      description,
      url: path,
      images: [
        {
          url: image,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

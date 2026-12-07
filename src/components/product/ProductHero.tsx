"use client";

import { useState } from "react";
import Image from "next/image";
import { FaCheck, FaWhatsapp } from "react-icons/fa";
import styles from "./ProductHero.module.css";
import type { Product } from "@/types/catalogue";

interface Props {
  product: Product;
  whatsappLink: string,
}

export default function ProductHero({ product, whatsappLink }: Props) {
  const [selectedImage, setSelectedImage] = useState(product.images[0]);
  const featureItems = product.type === "belt"
    ? [
        product.specifications.feature1,
        product.specifications.feature2,
        product.specifications.feature3,
        product.specifications.feature4,
        product.specifications.feature5,
        product.specifications.feature6,
      ]
    : product.type === "watch"
      ? [
          product.specifications.feature1,
          product.specifications.feature2,
          "1-Year Warranty",
          product.specifications.feature3,
          product.specifications.feature4,
        ]
      : [
          product.specifications.feature1,
          product.specifications.feature2,
          "1-Year Warranty",
          "Free delivery Nationwide",
        ];
  const features = featureItems.filter(
    (feature): feature is string => Boolean(feature)
  );

  return (
    <section className={styles.section}>
      <div className={`container ${styles.wrapper}`}>
        {/* LEFT COLUMN */}
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            {selectedImage.endsWith(".png") ? (
              <Image
                src={selectedImage}
                alt={product.name}
                width={650}
                height={650}
                priority
              />
            ):(
              <video
                controls
                playsInline
                autoPlay
                muted
                loop
              >
              <source src={selectedImage} type="video/mp4" />
            </video>
            )}
          </div>

          <div className={styles.thumbnails}>
            {product.images.map((image) => (
              <button
                key={image}
                className={`${styles.thumb} ${
                  selectedImage === image ? styles.active : ""
                }`}
                onClick={() => setSelectedImage(image)}
              >
                <Image
                  src={image}
                  alt={product.name}
                  width={90}
                  height={90}
                />
              </button>
            ))}

            {product.videos.map((video) => (
              <button
                key={video.src}
                className={`${styles.thumb} ${
                  selectedImage === video.src ? styles.active : ""
                }`}
                onClick={() => setSelectedImage(video.src)}
              >
                <div className={styles.videoThumb}>
                  <Image
                    src={video.thumbnail}
                    alt={product.name}
                    width={90}
                    height={90}
                  />
                  <div className={styles.playButton}>▶</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className={styles.info}>
          <span className={styles.collection}>
            {product.collection} Collection
          </span>

          <h1>{product.name}</h1>

          <p className={styles.description}>
            {product.description}
          </p>

          <ul className={styles.features}>
            {features.map((feature) => (
              <li key={feature}>
                <FaCheck />
                {feature}
              </li>
            ))}
          </ul>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.button}
          >
            <FaWhatsapp />
            Order on WhatsApp
          </a>

        </div>
      </div>
    </section>
  );
}

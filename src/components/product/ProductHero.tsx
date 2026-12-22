"use client";

import { useState } from "react";
import Image from "next/image";
import { FaCheck, FaWhatsapp } from "react-icons/fa";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import styles from "./ProductHero.module.css";
import type { Product } from "@/types/catalogue";
import { getWhatsAppOrderLink } from "@/lib/utils/whatsapp";
import { useCart } from "@/features/cart/hooks/useCart";

interface Props {
  product: Product;
  initialWaistSize?: number;
}

const beltColorVariants = [
  {
    slug: "signature-statesman-belt",
    model: "Signature",
    color: "Green/Gold",
    swatch: "linear-gradient(135deg, #245844 0 50%, #b99a45 50% 100%)",
  },
  {
    slug: "classic-statesman-belt",
    model: "Classic",
    color: "Brown/Silver",
    swatch: "linear-gradient(135deg, #765239 0 50%, #a9adb2 50% 100%)",
  },
  {
    slug: "executive-statesman-belt",
    model: "Executive",
    color: "Black/Gunmetal",
    swatch: "linear-gradient(135deg, #17191c 0 50%, #777d84 50% 100%)",
  },
];

export default function ProductHero({ product, initialWaistSize }: Props) {
  const [selectedImage, setSelectedImage] = useState(product.images[0]);
  const [selectedWaistSize, setSelectedWaistSize] = useState<number | null>(() => {
    const variant = product.variants.find(
      (item) => item.waistSize === initialWaistSize
    );
    return variant && variant.stock > 0 ? variant.waistSize : null;
  });
  const [cartMessage, setCartMessage] = useState("");
  const { addItem, isAdding } = useCart();
  const requiresWaistSize = product.type === "belt";
  const selectedVariant = product.variants.find(
    (variant) => variant.waistSize === selectedWaistSize
  );
  const whatsappLink = !requiresWaistSize || selectedWaistSize !== null
    ? getWhatsAppOrderLink(product, selectedWaistSize ?? undefined)
    : undefined;

  async function handleAddToCart() {
    if (selectedWaistSize === null) return;

    const result = await addItem({
      productId: product.id,
      waistSize: selectedWaistSize,
    });
    setCartMessage(result.success
      ? "Added to cart."
      : result.message ?? "Unable to add this size to your cart.");
  }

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
  const showBeltColorVariants = beltColorVariants.some(
    (variant) => variant.slug === product.slug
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

          {showBeltColorVariants && (
            <div className={styles.colorVariants}>
              <span className={styles.variantLabel}>Collection</span>
              <div className={styles.variantOptions}>
                {beltColorVariants.map((variant) => (
                  <Link
                    key={variant.slug}
                    href={`/products/${variant.slug}${selectedWaistSize === null
                      ? ""
                      : `?waistSize=${selectedWaistSize}`}`}
                    className={`${styles.colorVariant} ${
                      variant.slug === product.slug ? styles.selectedColorVariant : ""
                    }`}
                    aria-current={variant.slug === product.slug ? "page" : undefined}
                    aria-label={`${variant.model}, ${variant.color}`}
                  >
                    <span
                      className={styles.colorSwatch}
                      style={{ background: variant.swatch }}
                      aria-hidden="true"
                    />
                    <span className={styles.colorVariantText}>
                      <span className={styles.variantName}>{variant.model}</span>
                      <span className={styles.variantColor}>{variant.color}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {requiresWaistSize && (
            <div className={styles.variation}>
              <label htmlFor="waist-size">Waist size</label>
              <select
                id="waist-size"
                value={selectedWaistSize ?? ""}
                onChange={(event) => {
                  setSelectedWaistSize(event.target.value
                    ? Number(event.target.value)
                    : null);
                  setCartMessage("");
                }}
              >
                <option value="">Select a size</option>
                {product.variants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.waistSize}
                    disabled={variant.stock < 1}
                  >
                    {variant.waistSize}{variant.stock < 1 ? " — Out of stock" : ` — ${variant.stock} available`}
                  </option>
                ))}
              </select>
            </div>
          )}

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
            className={`${styles.button} ${!whatsappLink ? styles.disabled : ""}`}
            aria-disabled={!whatsappLink}
            onClick={(event) => {
              if (!whatsappLink) {
                event.preventDefault();
                setCartMessage("Please select a waist size first.");
              }
            }}
          >
            <FaWhatsapp />
            Order on WhatsApp
          </a>

          {requiresWaistSize && (
            <button
              type="button"
              className={`${styles.button} ${styles.cartButton}`}
              disabled={!selectedVariant || selectedVariant.stock < 1 || isAdding}
              onClick={handleAddToCart}
            >
              <ShoppingBag />
              {isAdding ? "Adding..." : "Add to Cart"}
            </button>
          )}

          {cartMessage && (
            <p className={styles.cartMessage} role="status">
              {cartMessage}
            </p>
          )}

        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FaCheck, FaWhatsapp } from "react-icons/fa";
import {
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./ProductHero.module.css";
import ProductSpecs from "./ProductSpecs";
import type { Product } from "@/types/catalogue";
import { getWhatsAppOrderLink } from "@/lib/utils/whatsapp";
import { useCart } from "@/features/cart/hooks/useCart";
import { useCartDrawer } from "@/features/cart/context/CartDrawerContext";
import CheckoutChoiceDialog from "@/features/checkout/components/CheckoutChoiceDialog";
import { formatPKR } from "@/lib/utils/format-pkr";

interface Props {
  product: Product;
  initialWaistSize?: number;
  isAuthenticated: boolean;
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

export default function ProductHero({
  product,
  initialWaistSize,
  isAuthenticated,
}: Props) {
  const router = useRouter();
  const galleryItems = [
    ...product.images.map((src) => ({ type: "image" as const, src })),
    ...product.videos.map(({ src, thumbnail }) => ({
      type: "video" as const,
      src,
      thumbnail,
    })),
  ];
  const galleryTrackRef = useRef<HTMLDivElement>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [selectedWaistSize, setSelectedWaistSize] = useState<number | null>(() => {
    const variant = product.variants.find(
      (item) => item.waistSize === initialWaistSize
    );
    return variant?.waistSize !== undefined && variant.stock > 0
      ? variant.waistSize
      : null;
  });
  const [cartMessage, setCartMessage] = useState("");
  const [waistSizeError, setWaistSizeError] = useState("");
  const [checkoutChoiceUrl, setCheckoutChoiceUrl] = useState("");
  const [showCheckoutChoice, setShowCheckoutChoice] = useState(false);
  const waistSizeRef = useRef<HTMLFieldSetElement>(null);
  const { addItem, isAdding } = useCart();
  const { openCart } = useCartDrawer();
  const requiresWaistSize = product.type === "belt";
  const selectedVariant = requiresWaistSize
    ? product.variants.find(
        (variant) => variant.waistSize === selectedWaistSize
      )
    : product.variants.find((variant) => variant.waistSize === undefined);
  const isNonBeltOutOfStock = !requiresWaistSize
    && (!selectedVariant || selectedVariant.stock < 1);
  const waistSizeVariants = product.variants.filter(
    (variant): variant is (typeof product.variants)[number] & { waistSize: number } =>
      variant.waistSize !== undefined
  );
  const whatsappLink = getWhatsAppOrderLink(
    product,
    selectedWaistSize ?? undefined
  );

  function validatePurchaseSelection() {
    setCartMessage("");

    if (requiresWaistSize && selectedWaistSize === null) {
      setWaistSizeError("Please select a trouser waist size first.");
      waistSizeRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return false;
    }

    if (!selectedVariant || selectedVariant.stock < 1) {
      if (requiresWaistSize) {
        setWaistSizeError("Please select an in-stock trouser waist size.");
        waistSizeRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      } else {
        setCartMessage("This product is out of stock.");
      }
      return false;
    }

    setWaistSizeError("");
    return true;
  }

  async function handleAddToCart() {
    if (!validatePurchaseSelection()) return;

    const result = await addItem({
      productId: product.id,
      waistSize: requiresWaistSize ? selectedWaistSize ?? undefined : undefined,
    });
    if (result.success) {
      setCartMessage("");
      openCart();
      return;
    }

    setCartMessage(result.message ?? "Unable to add this size to your cart.");
  }

  function handleBuyNow() {
    if (!validatePurchaseSelection()) return;

    const params = new URLSearchParams({ buyNow: product.slug });
    if (requiresWaistSize) {
      params.set("waistSize", String(selectedWaistSize));
    }

    const checkoutUrl = `/checkout?${params.toString()}`;
    if (isAuthenticated) {
      router.push(checkoutUrl);
      return;
    }

    setCheckoutChoiceUrl(checkoutUrl);
    setShowCheckoutChoice(true);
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

  function scrollToGallerySlide(index: number) {
    const track = galleryTrackRef.current;
    const slide = track?.children.item(index);
    if (track && slide instanceof HTMLElement) {
      track.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    }
  }

  function updateActiveGallerySlide() {
    const track = galleryTrackRef.current;
    if (!track) return;

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((slide, index) => {
      if (!(slide instanceof HTMLElement)) return;

      const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    setActiveGalleryIndex((currentIndex) =>
      currentIndex === closestIndex ? currentIndex : closestIndex
    );
  }

  return (
    <section className={styles.section}>
      <div className={`container ${styles.wrapper}`}>
        {/* LEFT COLUMN */}
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            <div
              className={styles.galleryTrack}
              ref={galleryTrackRef}
              onScroll={updateActiveGallerySlide}
              role="region"
              aria-label={`${product.name} gallery`}
            >
              {galleryItems.map((item, index) => (
                <div
                  className={styles.gallerySlide}
                  key={`${item.type}-${index}-${item.src}`}
                >
                  {item.type === "image" ? (
                    <Image
                      src={item.src}
                      alt={`${product.name}, image ${index + 1}`}
                      width={650}
                      height={650}
                      sizes="(max-width: 900px) 90vw, 45vw"
                      priority={index === 0}
                    />
                  ) : (
                    <video
                      controls
                      playsInline
                      autoPlay
                      muted
                      loop
                      poster={item.thumbnail || undefined}
                    >
                      <source src={item.src} type="video/mp4" />
                    </video>
                  )}
                </div>
              ))}
            </div>
            {galleryItems.length > 1 && (
              <div
                className={styles.galleryControls}
                role="group"
                aria-label="Gallery controls"
              >
                <button
                  type="button"
                  className={styles.galleryControlButton}
                  aria-label="Previous image"
                  disabled={activeGalleryIndex === 0}
                  onClick={() => scrollToGallerySlide(activeGalleryIndex - 1)}
                >
                  <ChevronLeft aria-hidden="true" size={20} />
                </button>
                <span className={styles.galleryCount} aria-live="polite">
                  {activeGalleryIndex + 1} / {galleryItems.length}
                </span>
                <button
                  type="button"
                  className={styles.galleryControlButton}
                  aria-label="Next image"
                  disabled={activeGalleryIndex === galleryItems.length - 1}
                  onClick={() => scrollToGallerySlide(activeGalleryIndex + 1)}
                >
                  <ChevronRight aria-hidden="true" size={20} />
                </button>
              </div>
            )}
          </div>

          <CheckoutChoiceDialog
            checkoutUrl={checkoutChoiceUrl}
            open={showCheckoutChoice}
            onClose={() => setShowCheckoutChoice(false)}
          />
        </div>

        {/* RIGHT COLUMN */}
        <div className={styles.info}>
          <h1>{product.name}</h1>

          <p className={styles.price}>
            {product.discountPercent > 0 && (
              <span className={styles.originalPrice}>
                {formatPKR(product.originalPrice)}
              </span>
            )}
            <span>{formatPKR(product.price)}</span>
            {product.discountPercent > 0 && (
              <span className={styles.discountBadge}>
                {product.discountPercent}% off
              </span>
            )}
          </p>

          <ul className={styles.purchasePerks}>
            <li>
              <Truck aria-hidden="true" size={22} />
              <span>Free nationwide delivery</span>
            </li>
            <li>
              <PackageCheck aria-hidden="true" size={22} />
              <span>Cash on delivery available</span>
            </li>
          </ul>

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
            <fieldset className={styles.variation} ref={waistSizeRef}>
              <legend className={styles.variantLabel}>
                Trouser waist size (inches)
              </legend>
              <div className={styles.waistSizeOptions}>
                {waistSizeVariants.map((variant) => (
                  <span className={styles.waistSizeOption} key={variant.id}>
                    <button
                      type="button"
                      disabled={variant.stock < 1}
                      aria-pressed={selectedWaistSize === variant.waistSize}
                      aria-label={`Trouser waist size: ${variant.waistSize} inches${
                        variant.stock < 1 ? ", out of stock" : ""
                      }`}
                      className={`${styles.waistSizeButton} ${
                        selectedWaistSize === variant.waistSize
                          ? styles.selectedWaistSizeButton
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedWaistSize(variant.waistSize);
                        setWaistSizeError("");
                        setCartMessage("");
                      }}
                    >
                      {variant.waistSize}
                    </button>
                    {variant.stock < 1 && (
                      <span className={styles.outOfStockTooltip} aria-hidden="true">
                        Out of stock
                      </span>
                    )}
                  </span>
                ))}
              </div>
              {waistSizeError && (
                <p className={styles.waistSizeError} role="alert">
                  {waistSizeError}
                </p>
              )}
            </fieldset>
          )}

          <div className={styles.productActions}>
            <button
              type="button"
              className={`${styles.button} ${styles.buyNowButton}`}
              disabled={
                isAdding
                || (requiresWaistSize
                  ? Boolean(selectedVariant && selectedVariant.stock < 1)
                  : isNonBeltOutOfStock)
              }
              onClick={handleBuyNow}
            >
              <Zap />
              Buy Now
            </button>

            <button
              type="button"
              className={`${styles.button} ${styles.cartButton}`}
              disabled={
                isAdding
                || (requiresWaistSize
                  ? Boolean(selectedVariant && selectedVariant.stock < 1)
                  : isNonBeltOutOfStock)
              }
              onClick={handleAddToCart}
            >
              <ShoppingBag />
              {isAdding
                ? "Adding..."
                : isNonBeltOutOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}
            </button>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.button} ${styles.whatsappButton}`}
            >
              <FaWhatsapp />
              Message on WhatsApp
            </a>

          </div>

          {cartMessage && (
            <p className={styles.cartMessage} role="status">
              {cartMessage}
            </p>
          )}

          <h2 className={styles.contentHeading}>Description</h2>
          <p className={styles.description}>
            {product.description}
          </p>

          <h2 className={styles.contentHeading}>Features</h2>
          <ul className={styles.features}>
            {features.map((feature) => (
              <li key={feature}>
                <FaCheck />
                {feature}
              </li>
            ))}
          </ul>

        </div>

        <div className={styles.technicalDetails}>
          <ProductSpecs product={product} />
        </div>
      </div>
    </section>
  );
}

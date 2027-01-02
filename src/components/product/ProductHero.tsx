"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FaCheck } from "react-icons/fa";
import {
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./ProductHero.module.css";
import QuantitySelector from "@/features/cart/components/QuantitySelector";
import ProductSpecs from "./ProductSpecs";
import type { Product } from "@/types/catalogue";
import {
  getWhatsAppInterestLink,
  getWhatsAppOrderLink,
} from "@/lib/utils/whatsapp";
import { useCart } from "@/features/cart/hooks/useCart";
import { formatPKR } from "@/lib/utils/format-pkr";
import {
  GA4_CURRENCY,
  createGa4Item,
  trackGa4Event,
} from "@/lib/analytics/ga4";

interface Props {
  product: Product;
  rating?: number;
  reviewCount: number;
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
  rating,
  reviewCount,
}: Props) {
  const router = useRouter();
  const featuredBeltVideo = product.type === "belt"
    ? product.videos.find(({ src }) => src.endsWith("/reveal-optimized.mp4"))
    : undefined;
  const galleryItems = [
    ...(featuredBeltVideo && product.images[0]
      ? [
          {
            type: "featured-video" as const,
            src: featuredBeltVideo.src,
            poster: product.images[0],
          },
          ...product.images.slice(1).map((src) => ({
            type: "image" as const,
            src,
          })),
        ]
      : product.images.map((src) => ({ type: "image" as const, src }))),
    ...product.videos
      .filter(({ src }) => src !== featuredBeltVideo?.src)
      .map(({ src, thumbnail }) => ({
        type: "video" as const,
        src,
        thumbnail,
      })),
  ];
  const galleryTrackRef = useRef<HTMLDivElement>(null);
  const featuredPosterRef = useRef<HTMLImageElement>(null);
  const featuredVideoPlayAttemptedRef = useRef(false);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [featuredPosterLoaded, setFeaturedPosterLoaded] = useState(false);
  const [featuredVideoObjectUrl, setFeaturedVideoObjectUrl] = useState("");
  const [featuredVideoPlaying, setFeaturedVideoPlaying] = useState(false);
  const [selectedWaistSize, setSelectedWaistSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");
  const [isBuyNowPending, setIsBuyNowPending] = useState(false);
  const [waistSizeError, setWaistSizeError] = useState("");
  const waistSizeRef = useRef<HTMLFieldSetElement>(null);
  const lastViewedProductId = useRef<string | null>(null);
  const { isAdding } = useCart();
  const requiresWaistSize = product.type === "belt";
  const selectedVariant = requiresWaistSize
    ? product.variants.find(
        (variant) => variant.waistSize === selectedWaistSize
      )
    : product.variants.find((variant) => variant.waistSize === undefined);
  const isNonBeltOutOfStock = !requiresWaistSize
    && (!selectedVariant || selectedVariant.stock < 1);
  const isBuyNowDisabled =
    isAdding
    || isBuyNowPending
    || (requiresWaistSize
      ? Boolean(selectedVariant && selectedVariant.stock < 1)
      : isNonBeltOutOfStock);
  const waistSizeVariants = product.variants.filter(
    (variant): variant is (typeof product.variants)[number] & { waistSize: number } =>
      variant.waistSize !== undefined
  );
  const whatsappLink = getWhatsAppOrderLink(
    product,
    selectedWaistSize ?? undefined
  );
  const interestLink = getWhatsAppInterestLink(product);
  const featuredVideoSrc = featuredBeltVideo?.src;

  useEffect(() => {
    if (!featuredVideoSrc) return;

    const poster = featuredPosterRef.current;
    if (poster?.complete && poster.naturalWidth > 0) {
      setFeaturedPosterLoaded(true);
    }
  }, [featuredVideoSrc]);

  useEffect(() => {
    if (!featuredPosterLoaded || !featuredVideoSrc) return;

    const videoSrc = featuredVideoSrc;
    const controller = new AbortController();
    let objectUrl: string | undefined;

    async function downloadVideo() {
      try {
        const response = await fetch(videoSrc, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(
            `Video download failed with status ${response.status}.`
          );
        }

        const videoBlob = await response.blob();
        if (controller.signal.aborted) return;
        if (videoBlob.size === 0) {
          throw new Error("The downloaded gallery video is empty.");
        }

        objectUrl = URL.createObjectURL(videoBlob);
        setFeaturedVideoObjectUrl(objectUrl);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Unable to download the featured belt gallery video.", error);
      }
    }

    void downloadVideo();

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [featuredPosterLoaded, featuredVideoSrc]);

  useEffect(() => {
    if (lastViewedProductId.current === product.id) return;

    lastViewedProductId.current = product.id;
    const item = createGa4Item(product);
    trackGa4Event("view_item", {
      ecommerce: {
        currency: GA4_CURRENCY,
        value: product.price,
        items: [item],
      },
    });
  }, [product]);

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

  function handleBuyNow() {
    if (isBuyNowPending) return;
    if (!validatePurchaseSelection()) return;

    setIsBuyNowPending(true);
    const item = createGa4Item(
      product,
      quantity,
      selectedWaistSize === null ? undefined : `Waist ${selectedWaistSize}`
    );
    trackGa4Event("buy_now_click", {
      ecommerce: {
        currency: GA4_CURRENCY,
        value: item.price * quantity,
        items: [item],
      },
    });

    const params = new URLSearchParams({ buyNow: product.slug });
    params.set("quantity", String(quantity));
    if (requiresWaistSize) {
      params.set("waistSize", String(selectedWaistSize));
    }

    router.push(`/checkout?${params.toString()}`);
  }

  function handleWhatsAppClick() {
    const item = createGa4Item(
      product,
      1,
      selectedWaistSize === null ? undefined : `Waist ${selectedWaistSize}`
    );
    trackGa4Event("whatsapp_click", {
      link_domain: "wa.me",
      link_url: "https://wa.me",
      ecommerce: { items: [item] },
    });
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
              className={`${styles.galleryTrack} ${
                galleryItems[activeGalleryIndex]?.type === "video"
                  ? styles.videoGalleryTrack
                  : ""
              }`}
              ref={galleryTrackRef}
              onScroll={updateActiveGallerySlide}
              role="region"
              aria-label={`${product.name} gallery`}
            >
              {galleryItems.map((item, index) => (
                <div
                  className={`${styles.gallerySlide} ${
                    item.type === "video" ? styles.videoSlide : ""
                  }`}
                  key={`${item.type}-${index}-${item.src}`}
                >
                  {item.type === "featured-video" ? (
                    <div className={styles.featuredVideoSlide}>
                      <Image
                        ref={featuredPosterRef}
                        src={item.poster}
                        alt={`${product.name}, image 1`}
                        width={650}
                        height={650}
                        sizes="(max-width: 900px) 90vw, 45vw"
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        onLoad={() => setFeaturedPosterLoaded(true)}
                      />
                      {featuredVideoObjectUrl && (
                        <video
                          className={`${styles.featuredVideo} ${
                            featuredVideoPlaying
                              ? styles.featuredVideoPlaying
                              : ""
                          }`}
                          src={featuredVideoObjectUrl}
                          poster={item.poster}
                          playsInline
                          autoPlay
                          muted
                          loop
                          onCanPlay={(event) => {
                            if (featuredVideoPlayAttemptedRef.current) return;
                            featuredVideoPlayAttemptedRef.current = true;
                            void event.currentTarget.play().catch((error: unknown) => {
                              console.error(
                                "Unable to autoplay the featured belt gallery video.",
                                error
                              );
                            });
                          }}
                          onPlaying={() => setFeaturedVideoPlaying(true)}
                          onError={(event) => {
                            console.error(
                              "Unable to play the featured belt gallery video.",
                              event.currentTarget.error
                            );
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  ) : item.type === "image" ? (
                    <Image
                      src={item.src}
                      alt={`${product.name}, image ${index + 1}`}
                      width={650}
                      height={650}
                      sizes="(max-width: 900px) 90vw, 45vw"
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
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

        </div>

        {/* RIGHT COLUMN */}
        <div className={styles.info}>
          {rating !== undefined && (
            <button
              type="button"
              className={styles.ratingSummary}
              aria-label={`${rating.toFixed(1)} out of 5 stars, ${reviewCount} reviews`}
              onClick={() => {
                document.getElementById("customer-reviews")?.scrollIntoView({
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth",
                });
              }}
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  aria-hidden="true"
                  size={16}
                  className={index < Math.round(rating)
                    ? styles.ratingSummaryStarFilled
                    : styles.ratingSummaryStar}
                />
              ))}
              <span className={styles.ratingSummaryCount}>
                ({reviewCount})
              </span>
            </button>
          )}
          <h1>{product.name}</h1>
          {product.subtitle && (
            <p className={styles.subtitle}>{product.subtitle}</p>
          )}

          <p className={styles.price}>
            {product.launchingSoon ? (
              <span>Launching soon</span>
            ) : (
              <>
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
              </>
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
                    onClick={() => {
                      trackGa4Event("select_color", {
                        item_id: product.id,
                        item_name: product.name,
                        color: variant.color,
                        selected_collection: variant.model,
                        selected_product_slug: variant.slug,
                      });
                    }}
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
                        setQuantity((currentQuantity) =>
                          Math.min(currentQuantity, variant.stock)
                        );
                        setWaistSizeError("");
                        setCartMessage("");
                        const item = createGa4Item(
                          product,
                          1,
                          `Waist ${variant.waistSize}`
                        );
                        trackGa4Event("select_size", {
                          size: variant.waistSize,
                          ecommerce: {
                            currency: GA4_CURRENCY,
                            value: item.price,
                            items: [item],
                          },
                        });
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
            {!product.launchingSoon && (
              <div className={styles.quantitySelector}>
                <span className={styles.variantLabel}>Quantity</span>
                <QuantitySelector
                  quantity={quantity}
                  max={selectedVariant?.stock}
                  disabled={
                    selectedVariant
                      ? selectedVariant.stock < 1
                      : !requiresWaistSize || selectedWaistSize !== null
                  }
                  onIncrease={() => {
                    if (requiresWaistSize && selectedWaistSize === null) {
                      validatePurchaseSelection();
                      return;
                    }
                    if (!selectedVariant) return;
                    setQuantity((currentQuantity) =>
                      Math.min(currentQuantity + 1, selectedVariant.stock)
                    );
                  }}
                  onDecrease={() => {
                    setQuantity((currentQuantity) =>
                      Math.max(currentQuantity - 1, 1)
                    );
                  }}
                />
              </div>
            )}
            {product.launchingSoon ? (
              <a
                href={interestLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.button} ${styles.buyNowButton}`}
                onClick={handleWhatsAppClick}
              >
                <Image
                  src="/whatsapp.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className={styles.whatsappIcon}
                />
                Show Interest
              </a>
            ) : (
              <button
                type="button"
                className={`${styles.button} ${styles.buyNowButton}`}
                disabled={isBuyNowDisabled}
                aria-busy={isBuyNowPending}
                onClick={handleBuyNow}
              >
                {isBuyNowPending
                  ? <span className={styles.buyNowSpinner} aria-hidden="true" />
                  : <Zap />}
                <span className={styles.buyNowButtonText}>
                  <span>{isBuyNowPending ? "Loading..." : "Buy Now"}</span>
                  <span className={styles.buyNowButtonNote}>
                    No payment required. Cash on delivery
                  </span>
                </span>
              </button>
            )}

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.button} ${styles.whatsappButton}`}
              onClick={handleWhatsAppClick}
            >
              <Image
                src="/whatsapp.svg"
                alt=""
                width={24}
                height={24}
                unoptimized
                className={styles.whatsappIcon}
              />
              Need help? Ask on WhatsApp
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
      <div className={styles.mobileStickyBuyNow}>
        {product.launchingSoon ? (
          <a
            href={interestLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.mobileStickyBuyNowButton}
            onClick={handleWhatsAppClick}
          >
            Show Interest
          </a>
        ) : (
          <button
            type="button"
            className={styles.mobileStickyBuyNowButton}
            disabled={isBuyNowDisabled}
            aria-busy={isBuyNowPending}
            onClick={handleBuyNow}
          >
            <span className={styles.buyNowButtonText}>
              <span className={styles.buyNowButtonLabel}>
                {isBuyNowPending && (
                  <span className={styles.buyNowSpinner} aria-hidden="true" />
                )}
                <span>
                  {isBuyNowPending ? "Loading..." : `Buy Now ${formatPKR(product.price)}`}
                </span>
              </span>
              <span className={styles.buyNowButtonNote}>
                No payment required. Cash on delivery
              </span>
            </span>
          </button>
        )}
      </div>
      <a
        href={product.launchingSoon ? interestLink : whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.mobileFloatingWhatsapp}
        aria-label="Chat with us on WhatsApp"
        onClick={handleWhatsAppClick}
      >
        <Image
          src="/whatsapp.svg"
          alt=""
          width={28}
          height={28}
          unoptimized
          className={styles.whatsappIcon}
        />
      </a>
    </section>
  );
}

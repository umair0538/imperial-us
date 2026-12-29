"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./ProductCard.module.css";
import { formatPKR } from "@/lib/utils/format-pkr";
import { createGa4Item, trackGa4Event } from "@/lib/analytics/ga4";

export interface ProductCardProduct {
    id: string;
    name: string;
    slug: string;
    type: "watch" | "sunglasses" | "belt";
    price: number;
    originalPrice: number;
    discountPercent: number;
    launchingSoon: boolean;
    heroImage?: string;
    images: string[];
}

interface ProductCardProps {
    product: ProductCardProduct;
    itemListName: string;
}

export default function ProductCard({
    product,
    itemListName,
}: ProductCardProps) {
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const images = product.heroImage
        ? [product.heroImage, ...product.images.filter((image) => image !== product.heroImage)]
        : product.images;

    const [activeImage, setActiveImage] = useState(0);

    const scrollToImage = (index: number) => {
        const container = imageContainerRef.current;

        if (!container) return;

        const nextIndex = Math.max(
            0,
            Math.min(index, images.length - 1)
        );

        container.scrollTo({
            left: container.clientWidth * nextIndex,
            behavior: "smooth",
        });

        setActiveImage(nextIndex);
    };

    const handleScroll = () => {
        const container = imageContainerRef.current;

        if (!container) return;

        const index = Math.round(
            container.scrollLeft / container.clientWidth
        );

        setActiveImage(index);
    };

    const previousImage = () => {
        scrollToImage(activeImage - 1);
    };

    const nextImage = () => {
        scrollToImage(activeImage + 1);
    };

    return (
        <article className={styles.card}>

            {/* IMAGE CAROUSEL */}
            <div className={styles.imageArea}>

                <div
                    ref={imageContainerRef}
                    className={styles.imageScroller}
                    onScroll={handleScroll}
                >
                    {images.map((image, index) => (
                        <Link
                            key={`${product.id}-${index}`}
                            href={`/products/${product.slug}`}
                            className={styles.imageSlide}
                            aria-label={`${product.name} image ${index + 1}`}
                            onClick={() => {
                                trackGa4Event("select_item", {
                                    ecommerce: {
                                        item_list_name: itemListName,
                                        items: [createGa4Item(product)],
                                    },
                                });
                            }}
                        >
                            <Image
                                src={image}
                                alt={`${product.name} ${index + 1}`}
                                fill
                                sizes="(max-width: 600px) 50vw, (max-width: 992px) 50vw, 25vw"
                                className={`${styles.productImage} ${product.heroImage ? styles.coverImage : ""}`}
                            />
                        </Link>
                    ))}
                </div>


                {/* PREVIOUS */}
                {images.length > 1 && activeImage > 0 && (
                    <button
                        type="button"
                        className={`${styles.arrow} ${styles.arrowLeft}`}
                        onClick={previousImage}
                        aria-label="Previous image"
                    >
                        <span>‹</span>
                    </button>
                )}


                {/* NEXT */}
                {images.length > 1 &&
                    activeImage < images.length - 1 && (
                        <button
                            type="button"
                            className={`${styles.arrow} ${styles.arrowRight}`}
                            onClick={nextImage}
                            aria-label="Next image"
                        >
                            <span>›</span>
                        </button>
                    )}
            </div>


            {/* PRODUCT INFORMATION */}
            <div className={styles.info}>

                <Link
                    href={`/products/${product.slug}`}
                    className={styles.productName}
                    onClick={() => {
                        trackGa4Event("select_item", {
                            ecommerce: {
                                item_list_name: itemListName,
                                items: [createGa4Item(product)],
                            },
                        });
                    }}
                >
                    {product.name}
                </Link>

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
            </div>

        </article>
    );
}
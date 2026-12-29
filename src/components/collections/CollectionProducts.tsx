"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import styles from "./CollectionProducts.module.css";
import type { Product, Collection } from "@/types/catalogue";
import { createGa4Item, trackGa4Event } from "@/lib/analytics/ga4";

interface Props {
  collection: Collection;
  products: Product[];
}

export default function CollectionProducts({
  collection,
  products,
}: Props) {
  const router = useRouter();

  const openProduct = (product: Product) => {
    trackGa4Event("select_item", {
      ecommerce: {
        item_list_name: collection.name,
        items: [createGa4Item(product)],
      },
    });
    router.push(`/products/${product.slug}`);
  }

  return (
    <>
      {products.map((product, index) => (
        <section
          key={product.slug}
          className={styles.section}
        >
          <div
            className={`container ${styles.wrapper} ${
              index % 2 !== 0 ? styles.reverse : ""
            }`}
          >
            {/* Watch Image */}

            <motion.div
              className={`${styles.image} flex-2`}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Image
                src={product.heroImage}
                alt={product.name}
                width={1000}
                height={700}
                priority={index === 0}
                onClick={() => openProduct(product)}
              />
            </motion.div>

            {/* Product Details */}

            <motion.div
              className={`${styles.content} flex-1`}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >

              <h2 onClick={() => openProduct(product)}>
                {product.name}
              </h2>

              <p>{product.description}</p>

              <Link
                href={`/products/${product.slug}`}
                className={styles.button}
                onClick={() => {
                  trackGa4Event("select_item", {
                    ecommerce: {
                      item_list_name: collection.name,
                      items: [createGa4Item(product)],
                    },
                  });
                }}
              >
                View Details
              </Link>
            </motion.div>
          </div>
        </section>
      ))}
    </>
  );
}

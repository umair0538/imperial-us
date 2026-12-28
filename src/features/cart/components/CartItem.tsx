"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import QuantitySelector from "./QuantitySelector";
import styles from "./CartItem.module.css";
import type { ActionResult } from "../actions/update-item";
import { CartProduct } from "../types/cart";
import { formatPKR } from "@/lib/utils/format-pkr";

interface CartItemProps {
  product: CartProduct;
  quantity: number;
  onIncrease: () => Promise<ActionResult>;
  onDecrease: () => Promise<ActionResult>;
  onRemove: () => void;
}

export default function CartItem({
  product,
  quantity,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemProps) {
  const [quantityError, setQuantityError] = useState("");
  const price = product.price;
  const total = price * quantity;

  async function handleQuantityUpdate(
    update: () => Promise<ActionResult>
  ) {
    const result = await update();
    setQuantityError(
      result.success ? "" : result.message ?? "Unable to update cart."
    );
  }

  return (
    <div className="flex gap-4 border-b py-6 m-2">
      <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-lg">
        <Image
          src={product.heroImage}
          alt={product.name}
          width={120}
          height={100}
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex">
          <div className="flex-4 mr-1">
            <h3 className="font-semibold">
              {product.name}
            </h3>
            {product.type === "belt" && (
              <p className="mt-1 text-sm">
                {product.waistSize === undefined
                  ? <Link href={`/products/${product.slug}`}>Select a waist size</Link>
                  : `Waist size: ${product.waistSize}`}
              </p>
            )}
          </div>

          <div className="flex-1">
            <button
              onClick={onRemove}
              className="mt-2 flex items-center gap-1 text-sm transition hover:text-red-500 p-3 h-10 w-10"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {product.launchingSoon ? (
          <p className="mt-2 text-right text-sm">Launching soon</p>
        ) : (
          <div className="mt-2 flex justify-end gap-2 text-sm">
            {product.discountPercent > 0 && (
              <span className="text-[var(--text-secondary)] line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
            <span>
              {formatPKR(price)}
              {product.discountPercent > 0 && (
                <span className="ml-1 text-green-600">
                  ({product.discountPercent}% off)
                </span>
              )}
            </span>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <div>
            {product.launchingSoon ? (
              <span className="text-sm">Quantity: {quantity}</span>
            ) : (
              <QuantitySelector
                quantity={quantity}
                onIncrease={() => handleQuantityUpdate(onIncrease)}
                onDecrease={() => handleQuantityUpdate(onDecrease)}
              />
            )}
            {quantityError && (
              <p className={styles.quantityError} role="alert">
                {quantityError}
              </p>
            )}
          </div>

          <div className="text-right">
            {!product.launchingSoon && (
              <p className={`mt-1 text-sm ${styles.price} m-0`}>
                {formatPKR(total)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
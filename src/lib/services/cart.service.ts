import { CartRepository, type CartOwner } from "@/lib/repositories/cart.repository";
import type { Cart } from "@/features/cart/types/cart";

export interface ServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export class CartService {
  /**
   * Returns the current account or guest cart.
   */
  static async getCart(owner: CartOwner): Promise<ServiceResult<Cart>> {
    try {
      const cart = await CartRepository.getCart(owner);

      return {
        success: true,
        data: cart,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: "Unable to load cart.",
      };
    }
  }

  /**
   * Add item to cart.
   * If already exists, increment quantity.
   */
  static async addItem(
    owner: CartOwner,
    productId: string,
    waistSize?: number,
    quantity = 1
  ): Promise<ServiceResult> {
    try {
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { success: false, message: "Quantity must be at least one." };
      }

      const product = await CartRepository.getProductForCart(productId);
      if (!product) {
        return { success: false, message: "Product not found." };
      }
      if (product.launchingSoon) {
        return {
          success: false,
          message: "This product is launching soon and cannot be added to your cart yet.",
        };
      }

      if (product.type === "belt" && waistSize === undefined) {
        return { success: false, message: "Please select a waist size." };
      }

      if (product.type !== "belt" && waistSize !== undefined) {
        return { success: false, message: "This product has no waist-size variants." };
      }

      const selectedWaistSize = product.type === "belt" ? waistSize! : null;
      const variant = await CartRepository.getProductVariant(
        productId,
        selectedWaistSize
      );
      if (!variant) {
        return {
          success: false,
          message: selectedWaistSize === null
            ? "This product has no stock variant."
            : "That waist size is unavailable.",
        };
      }
      if (variant.stock < quantity) {
        return {
          success: false,
          message: selectedWaistSize === null
            ? `Only ${variant.stock} available.`
            : `Only ${variant.stock} available in waist size ${selectedWaistSize}.`,
        };
      }

      const existing = await CartRepository.getCartItem(
        owner,
        productId,
        selectedWaistSize
      );

      if (existing) {
        if (existing.quantity + quantity > variant.stock) {
          return {
            success: false,
            message: selectedWaistSize === null
              ? `Only ${variant.stock} available.`
              : `Only ${variant.stock} available in waist size ${selectedWaistSize}.`,
          };
        }

        const updated = await CartRepository.updateQuantity(
          existing.id,
          existing.quantity + quantity,
          owner,
          variant.id
        );

        return {
          success: true,
          data: updated,
        };
      }

      const created = await CartRepository.addItem({
        user_id: owner.userId ?? null,
        guest_cart_id: owner.guestCartId ?? null,
        product_id: productId,
        variant_id: variant.id,
        quantity,
        waist_size: selectedWaistSize,
      }, owner);

      return {
        success: true,
        data: created,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: process.env.NODE_ENV === "development"
          && error
          && typeof error === "object"
          && "message" in error
          && typeof error.message === "string"
          ? error.message
          : "Unable to add item to cart.",
      };
    }
  }

  /**
   * Update quantity.
   */
  static async updateQuantity(
    owner: CartOwner,
    cartItemId: string,
    quantity: number
  ): Promise<ServiceResult> {
    try {
      if (quantity <= 0) {
        await CartRepository.removeItem(cartItemId, owner);

        return {
          success: true,
        };
      }

      const cartItem = await CartRepository.getCartItemById(cartItemId, owner);
      if (!cartItem) {
        return { success: false, message: "Cart item not found." };
      }
      const product = await CartRepository.getProductForCart(cartItem.product_id);
      if (product?.launchingSoon && quantity > cartItem.quantity) {
        return {
          success: false,
          message: "This product is launching soon and cannot be added to your cart yet.",
        };
      }

      if (!cartItem.variant_id) {
        return {
          success: false,
          message: "Please remove and re-add this item to refresh its stock variant.",
        };
      }

      const stock = await CartRepository.getVariantStock(cartItem.variant_id);
      if (stock === null || quantity > stock) {
        return {
          success: false,
          message: cartItem.waist_size === null
            ? `Only ${stock ?? 0} available.`
            : `Only ${stock ?? 0} available in waist size ${cartItem.waist_size}.`,
        };
      }

      const item = await CartRepository.updateQuantity(
        cartItemId,
        quantity,
        owner
      );

      return {
        success: true,
        data: item,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: "Unable to update cart.",
      };
    }
  }

  /**
   * Remove item.
   */
  static async removeItem(
    owner: CartOwner,
    cartItemId: string
  ): Promise<ServiceResult<void>> {
    try {
      await CartRepository.removeItem(cartItemId, owner);

      return {
        success: true,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: "Unable to remove item.",
      };
    }
  }

  /**
   * Empty cart.
   */
  static async clearCart(
    owner: CartOwner
  ): Promise<ServiceResult<void>> {
    try {
      await CartRepository.clearCart(owner);

      return {
        success: true,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: "Unable to clear cart.",
      };
    }
  }
}
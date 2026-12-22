import { CartRepository } from "@/lib/repositories/cart.repository";
import type { Cart } from "@/features/cart/types/cart";

export interface ServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export class CartService {
  /**
   * Returns the current user's cart
   */
  static async getCart(userId: string): Promise<ServiceResult<Cart>> {
    try {
      const cart = await CartRepository.getCart(userId);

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
    userId: string,
    productId: string,
    waistSize?: number,
    quantity = 1
  ): Promise<ServiceResult> {
    try {
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { success: false, message: "Quantity must be at least one." };
      }

      const productType = await CartRepository.getProductType(productId);
      if (!productType) {
        return { success: false, message: "Product not found." };
      }

      if (productType === "belt" && waistSize === undefined) {
        return { success: false, message: "Please select a waist size." };
      }

      if (productType !== "belt" && waistSize !== undefined) {
        return { success: false, message: "This product has no waist-size variants." };
      }

      const selectedWaistSize = productType === "belt" ? waistSize! : null;
      const stock = selectedWaistSize === null
        ? null
        : await CartRepository.getVariantStock(productId, selectedWaistSize);

      if (selectedWaistSize !== null && stock === null) {
        return { success: false, message: "That waist size is unavailable." };
      }

      const existing = await CartRepository.getCartItem(
        userId,
        productId,
        selectedWaistSize
      );

      if (existing) {
        if (stock !== null && existing.quantity + quantity > stock) {
          return {
            success: false,
            message: `Only ${stock} available in waist size ${selectedWaistSize}.`,
          };
        }

        const updated = await CartRepository.updateQuantity(
          existing.id,
          existing.quantity + quantity,
          userId
        );

        return {
          success: true,
          data: updated,
        };
      }

      const created = await CartRepository.addItem({
        user_id: userId,
        product_id: productId,
        quantity,
        waist_size: selectedWaistSize,
      });

      return {
        success: true,
        data: created,
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        message: "Unable to add item to cart.",
      };
    }
  }

  /**
   * Update quantity.
   */
  static async updateQuantity(
    userId: string,
    cartItemId: string,
    quantity: number
  ): Promise<ServiceResult> {
    try {
      if (quantity <= 0) {
        await CartRepository.removeItem(cartItemId, userId);

        return {
          success: true,
        };
      }

      const cartItem = await CartRepository.getCartItemById(cartItemId, userId);
      if (!cartItem) {
        return { success: false, message: "Cart item not found." };
      }

      if (cartItem.waist_size !== null) {
        const stock = await CartRepository.getVariantStock(
          cartItem.product_id,
          cartItem.waist_size
        );
        if (stock === null || quantity > stock) {
          return {
            success: false,
            message: `Only ${stock ?? 0} available in waist size ${cartItem.waist_size}.`,
          };
        }
      }

      const item = await CartRepository.updateQuantity(
        cartItemId,
        quantity,
        userId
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
    userId: string,
    cartItemId: string
  ): Promise<ServiceResult<void>> {
    try {
      await CartRepository.removeItem(cartItemId, userId);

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
    userId: string
  ): Promise<ServiceResult<void>> {
    try {
      await CartRepository.clearCart(userId);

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
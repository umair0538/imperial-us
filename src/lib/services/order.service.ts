import { CartRepository } from "../repositories/cart.repository";
import { CatalogueRepository } from "../repositories/catalogue.repository";
import { OrderRepository } from "../repositories/order.repository";
import type { CartItem } from "@/features/cart/types/cart";
import type { BuyNowSelection, ShippingAddress } from "@/features/checkout/types/checkout";
import { AddressService } from "@/lib/services/address.service";
import { WarrantyService } from "@/lib/services/warranty.service";
import { VoucherService, type VoucherQuote } from "@/lib/services/voucher.service";
import { sendOrderConfirmationEmail } from "@/lib/services/order-confirmation-email.service";

type ResolveItemsResult =
  | { items: CartItem[] }
  | { message: string };

export class OrderService {
  private static async resolveOrderItems(
    userId: string | null,
    buyNowSelection?: BuyNowSelection,
    guestCartId?: string
  ): Promise<ResolveItemsResult> {
    if (buyNowSelection !== undefined) {
      if (
        !buyNowSelection
        || typeof buyNowSelection.productSlug !== "string"
        || !buyNowSelection.productSlug.trim()
        || buyNowSelection.productSlug.length > 120
        || !Number.isSafeInteger(buyNowSelection.quantity)
        || buyNowSelection.quantity < 1
      ) {
        return { message: "The selected product is invalid." };
      }

      const product = await CatalogueRepository.getProductBySlug(
        buyNowSelection.productSlug
      );
      if (!product) {
        return { message: "The selected product is no longer available." };
      }
      if (product.launchingSoon) {
        return { message: "This product is launching soon and cannot be purchased yet." };
      }

      const waistSize = buyNowSelection.waistSize;
      if (product.type === "belt" && !Number.isInteger(waistSize)) {
        return { message: "Please select a waist size." };
      }
      if (product.type !== "belt" && waistSize !== undefined) {
        return { message: "This product has no waist-size variants." };
      }

      const variant = product.variants.find(
        (item) => item.waistSize === waistSize
      );
      if (!variant) {
        return { message: "The selected product variant is no longer available." };
      }
      if (variant.stock < buyNowSelection.quantity) {
        return {
          message: "The selected product is no longer available in the requested quantity.",
        };
      }

      return {
        items: [{
          id: `buy-now-${product.id}-${variant.id}`,
          quantity: buyNowSelection.quantity,
          product: {
            id: product.id,
            slug: product.slug,
            name: product.name,
            heroImage: product.heroImage,
            price: product.price,
            originalPrice: product.originalPrice,
            discountPercent: product.discountPercent,
            launchingSoon: product.launchingSoon,
            stock: variant.stock,
            type: product.type,
            variantId: variant.id,
            ...(variant.waistSize === undefined ? {} : { waistSize: variant.waistSize }),
          },
        }],
      };
    }

    if (userId === null && guestCartId === undefined) {
      return { message: "Guest checkout requires a valid cart." };
    }

    const cartOwner = userId !== null
      ? { userId }
      : { guestCartId: guestCartId! };
    const cart = await CartRepository.getCart(cartOwner);
    if (!cart?.items?.length) {
      return { message: "Your cart is empty." };
    }
    if (cart.items.some((item) => item.product.launchingSoon)) {
      return {
        message: "Remove launching-soon products from your cart before checkout.",
      };
    }

    return { items: cart.items };
  }

  static async previewVoucher(
    userId: string | null,
    code: string,
    buyNowSelection?: BuyNowSelection,
    guestCartId?: string
  ) {
    const resolved = await this.resolveOrderItems(
      userId,
      buyNowSelection,
      guestCartId
    );
    if (!("items" in resolved)) {
      return { success: false, message: resolved.message };
    }

    const result = await VoucherService.quote(code, resolved.items);
    if (!result.success) {
      return { success: false, message: result.message };
    }

    return { success: true, data: result.quote };
  }

  static async placeOrder(
    userId: string | null,
    address: ShippingAddress,
    buyNowSelection?: BuyNowSelection,
    guestCartId?: string,
    voucherCode?: string
  ) {
    if (
      userId === null
      && buyNowSelection === undefined
      && guestCartId === undefined
    ) {
      return {
        success: false,
        message: "Guest checkout requires a valid cart.",
      };
    }

    const resolved = await this.resolveOrderItems(
      userId,
      buyNowSelection,
      guestCartId
    );
    if (!("items" in resolved)) {
      return { success: false, message: resolved.message };
    }
    const itemsToOrder = resolved.items;

    if (itemsToOrder.some((item) => item.product.type === "belt" && item.product.waistSize === undefined)) {
      return {
        success: false,
        message: "Select a waist size for every belt in your cart before placing the order.",
      };
    }

    for (const item of itemsToOrder) {
      const variantId = item.product.variantId;
      if (!variantId) {
        return {
          success: false,
          message: "A cart item is missing its stock variant. Please remove and re-add it.",
        };
      }

      const stock = await CartRepository.getVariantStock(variantId);
      if (stock === null || item.quantity > stock) {
        return {
          success: false,
          message: item.product.waistSize === undefined
            ? `${item.product.name} is no longer available in the requested quantity.`
            : `Waist size ${item.product.waistSize} is no longer available in the requested quantity.`,
        };
      }
    }

    let voucherQuote: VoucherQuote | undefined;
    if (voucherCode !== undefined) {
      const voucherResult = await VoucherService.quote(voucherCode, itemsToOrder);
      if (!voucherResult.success) {
        return { success: false, message: voucherResult.message };
      }
      voucherQuote = voucherResult.quote;
    }

    const subtotal = itemsToOrder.reduce(
      (total, item) => total + item.product.originalPrice * item.quantity,
      0
    );

    const shipping = 0;

    const tax = 0;

    const discount = itemsToOrder.reduce(
      (total, item) =>
        total
        + (item.product.originalPrice - item.product.price) * item.quantity,
      0
    );

    const total =
      subtotal +
      shipping +
      tax -
      discount;

    if (userId !== null) {
      const { data: addresses } = await AddressService.getAddresses(userId);

      if (addresses && addresses.length === 0) {
        await AddressService.createAddress(userId, {
          label: "Home",
          firstName: address.firstName,
          lastName: address.lastName,
          phone: address.phone,
          addressLine1: address.address1,
          addressLine2: address.address2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode ?? "",
          country: address.country,
          isDefault: true,
        });
      }
    }

    const orderNumber =
      await this.generateOrderNumber();

    const order =
      await OrderRepository.createOrder({
        userId,
        orderNumber,
        subtotal,
        shipping,
        tax,
        discount,
        total,
        paymentStatus: "pending",
        paymentProvider: "COD",
        shippingAddress: address,
      });

    if (order.error) {
      return {
        success: false,
        message:
          "Unable to create order.",
      };
    }

    const orderItems = await OrderRepository.createOrderItems(
      order.data.id,
      itemsToOrder,
      userId,
      voucherQuote
    );

    if (orderItems.error) {
      const cleanup = await OrderRepository.discardUnredeemedOrder(
        order.data.id,
        userId
      );
      if (cleanup.error) {
        return {
          success: false,
          message: "Unable to complete your order. Please contact support.",
        };
      }

      if (orderItems.error.code === "P0001") {
        return {
          success: false,
          message: "A product is no longer available in the requested quantity. Please review your cart.",
        };
      }

      return {
        success: false,
        message:
          "Unable to create order items.",
      };
    }

    if (voucherQuote) {
      const redemption = await OrderRepository.consumeVoucher(
        voucherQuote.voucherId,
        order.data.id,
        userId
      );

      if (redemption.error) {
        const cleanup = await OrderRepository.discardUnredeemedOrder(
          order.data.id,
          userId
        );
        if (cleanup.error) {
          return {
            success: false,
            message: "Unable to apply the voucher or safely cancel the order. Please contact support.",
          };
        }

        return {
          success: false,
          message: redemption.error.code === "P0001"
            ? "This voucher no longer has enough eligible quantity. Please review your cart and try again."
            : "Unable to apply this voucher. Please try again.",
        };
      }
    }

    await OrderRepository.createOrderEvent({
        orderId: order.data.id,
        status: "pending",
        title: "Order Placed",
        description:
            "Your order has been successfully received.",
        userId,
    });

    if (userId !== null) {
      for (const item of orderItems.data) {
        await WarrantyService.createWarranty(
          order.data.id,
          item.id,
          userId
        );
      }
    }

    if (buyNowSelection === undefined) {
      if (userId !== null) {
        await CartRepository.clearCart({ userId });
      } else if (guestCartId) {
        await CartRepository.clearCart({ guestCartId });
      }
    }

    await sendOrderConfirmationEmail({
      orderId: order.data.id,
      orderNumber,
      recipient: address.email,
      address,
      items: orderItems.data.map((item) => ({
        name: item.product_name,
        quantity: item.quantity,
        totalPrice: Number(item.total_price),
        waistSize: item.waist_size,
      })),
      subtotal: Number(order.data.subtotal),
      shipping: Number(order.data.shipping),
      tax: Number(order.data.tax),
      discount: Number(order.data.discount),
      total: Number(order.data.total),
      paymentProvider: order.data.payment_provider,
      paymentStatus: order.data.payment_status,
    });

    return {
      success: true,
      message: "Order created successfully",
      data: {
        orderId: order.data.id,
        orderNumber,
        purchase: {
          transaction_id: orderNumber,
          value: Number(order.data.total),
          shipping: Number(order.data.shipping),
          tax: Number(order.data.tax),
          items: orderItems.data.map((item) => {
            const quantity = Number(item.quantity);

            return {
              item_id: item.product_id,
              item_name: item.product_name,
              price: Number(item.total_price) / quantity,
              quantity,
              ...(item.waist_size === null
                ? {}
                : { item_variant: `Waist ${item.waist_size}` }),
            };
          }),
        },
      },
    };
  }

  static async generateOrderNumber() {
    const date = new Date();

    const y = date.getFullYear();

    const m = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const d = String(
      date.getDate()
    ).padStart(2, "0");

    const random = Math.floor(
      100000 + Math.random() * 900000
    );

    return `IMP-${y}${m}${d}-${random}`;
  }

  static async getOrder(orderId: string, userId: string) {
    return OrderRepository.findById(orderId, userId);
  }

  static async getOrders(userId: string) {
    const orders = await OrderRepository.findCurrentUserOrders(userId);
    return orders.data;
  }
}
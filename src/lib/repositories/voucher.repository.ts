import { createClient } from "@/lib/supabase/server";

export interface VoucherRecord {
  id: string;
  discountPercent: number;
  isOpen: boolean;
  productType: "watch" | "sunglasses" | "belt" | null;
  remainingQuantity: number;
}

type VoucherRow = {
  id: string;
  discount_percent: number;
  is_open: boolean;
  product_type: VoucherRecord["productType"];
  remaining_quantity: number;
};

export class VoucherRepository {
  static async findByCode(code: string): Promise<VoucherRecord | null> {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_voucher_by_code", {
      p_code: code,
    });

    if (error) throw new Error(`Unable to look up voucher: ${error.message}`);

    const row: VoucherRow | undefined = Array.isArray(data) ? data[0] : undefined;
    if (!row) return null;

    return {
      id: row.id,
      discountPercent: row.discount_percent,
      isOpen: row.is_open,
      productType: row.product_type,
      remainingQuantity: row.remaining_quantity,
    };
  }
}

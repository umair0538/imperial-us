"use client";

import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  max?: number;
  disabled?: boolean;
}

export default function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  max,
  disabled = false,
}: QuantitySelectorProps) {
  return (
    <div className="inline-flex items-center rounded-lg border overflow-hidden">
      <button
        type="button"
        disabled={disabled || quantity <= 1}
        onClick={onDecrease}
        aria-label="Decrease quantity"
        className="flex h-10 w-10 items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40 p-0"
      >
        <Minus size={16} />
      </button>

      <output
        aria-live="polite"
        className="flex h-10 min-w-[50px] items-center justify-center border-x text-sm font-medium"
      >
        {quantity}
      </output>

      <button
        type="button"
        disabled={disabled || (max !== undefined && quantity >= max)}
        onClick={onIncrease}
        aria-label="Increase quantity"
        className="flex h-10 w-10 items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40 p-0"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
"use client";

import { Star } from "lucide-react";
import styles from "./StarRating.module.css";

interface Props {
  value: number;
  max?: number;
  editable?: boolean;
  size?: number;
  compactOnMobile?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({
  value,
  max = 5,
  editable = false,
  size = 20,
  compactOnMobile = false,
  onChange,
}: Props) {
  return (
    <div className="flex flex-nowrap items-center gap-1">
      {Array.from({ length: max }).map((_, index) => {
        const rating = index + 1;

        return (
          <button
            key={rating}
            type="button"
            disabled={!editable}
            onClick={() => onChange?.(rating)}
            className={`${styles.button} ${editable ? "cursor-pointer" : "cursor-default"}`}
          >
            <Star
              size={size}
              className={`${rating <= value
                ? "fill-[#C8A24B] text-[#C8A24B]"
                : "text-zinc-600"} ${compactOnMobile ? "max-sm:size-5" : ""}`}
            />
          </button>
        );
      })}
    </div>
  );
}
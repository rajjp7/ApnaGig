"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  score: number;
  outOf?: number;
  className?: string;
  hidden?: boolean;
};

export function RatingStars({ score, outOf = 5, className, hidden }: Props) {
  if (hidden) {
    return (
      <span className={cn("text-xs font-medium text-[#6B7280]", className)}>Rating withheld</span>
    );
  }
  const filled = Math.round((score / outOf) * 5);
  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`${score} out of ${outOf}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "w-3.5 h-3.5",
            i < filled ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-100"
          )}
        />
      ))}
      <span className="ml-1.5 text-xs font-semibold text-[#1A1A2E] tabular-nums">
        {score.toFixed(1)}
      </span>
    </div>
  );
}

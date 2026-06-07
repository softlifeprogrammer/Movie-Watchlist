import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number | null | undefined;
  onRatingChange?: (rating: number) => void;
  readOnly?: boolean;
}

export function RatingStars({ rating, onRatingChange, readOnly = false }: RatingStarsProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  
  const currentRating = hoverRating !== null ? hoverRating : (rating || 0);

  return (
    <div className="flex gap-1" onMouseLeave={() => setHoverRating(null)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!readOnly && onRatingChange) {
              onRatingChange(star);
            }
          }}
          onMouseEnter={() => !readOnly && setHoverRating(star)}
          className={cn(
            "focus:outline-none transition-transform duration-200",
            !readOnly && "hover:scale-110 cursor-pointer",
            readOnly && "cursor-default"
          )}
          data-testid={`star-${star}`}
        >
          <Star
            className={cn(
              "w-4 h-4 transition-colors duration-200",
              star <= currentRating
                ? "fill-primary text-primary"
                : "fill-transparent text-muted-foreground/50"
            )}
          />
        </button>
      ))}
    </div>
  );
}

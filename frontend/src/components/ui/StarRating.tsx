import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: number;
  showCount?: boolean;
  count?: number;
}

export const StarRating = ({ rating, size = 16, showCount, count }: StarRatingProps) => (
  <div className="flex items-center gap-1">
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
        />
      ))}
    </div>
    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
      {rating.toFixed(1)}
    </span>
    {showCount && count !== undefined && (
      <span className="text-sm text-gray-400">({count})</span>
    )}
  </div>
);

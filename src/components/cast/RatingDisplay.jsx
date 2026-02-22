import React from 'react';
import { Star } from 'lucide-react';

export default function RatingDisplay({ rating = 0, count = 0, size = 'md' }) {
  const sizeClass = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }[size];

  const textSize = {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }[size];

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${
              star <= Math.round(rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
      {count > 0 && (
        <span className={`${textSize} text-gray-600 font-medium`}>
          {rating.toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
}
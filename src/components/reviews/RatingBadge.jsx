import React from 'react';
import { Star, Users } from 'lucide-react';

export default function RatingBadge({ rating, reviewCount, size = 'md', showCount = true }) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  if (!rating || rating === 0) {
    return (
      <div className={`flex items-center gap-1 text-gray-400 ${sizeClasses[size]}`}>
        <Star className={`${starSizes[size]} text-gray-300`} />
        <span>未評価</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Star className={`${starSizes[size]} fill-amber-400 text-amber-400`} />
        <span className={`font-bold text-amber-600 ${sizeClasses[size]}`}>
          {rating.toFixed(1)}
        </span>
      </div>
      {showCount && reviewCount > 0 && (
        <div className={`flex items-center gap-1 text-gray-600 ${sizeClasses[size]}`}>
          <Users className={`${starSizes[size]}`} />
          <span>({reviewCount}件)</span>
        </div>
      )}
    </div>
  );
}
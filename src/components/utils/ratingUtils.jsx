import { base44 } from '@/api/base44Client';

export async function getAverageRating(castId) {
  try {
    const reviews = await base44.entities.Review.filter({ cast_id: castId });
    const publicReviews = reviews.filter(r => r.is_public && r.rating);
    
    if (publicReviews.length === 0) return 0;
    
    const sum = publicReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / publicReviews.length).toFixed(1);
  } catch (err) {
    console.error('Error calculating average rating:', err);
    return 0;
  }
}

export async function getReviewCount(castId) {
  try {
    const reviews = await base44.entities.Review.filter({ cast_id: castId });
    return reviews.filter(r => r.is_public).length;
  } catch (err) {
    console.error('Error getting review count:', err);
    return 0;
  }
}

export async function getCastRatingStats(castId) {
  try {
    const reviews = await base44.entities.Review.filter({ cast_id: castId });
    const publicReviews = reviews.filter(r => r.is_public && r.rating);
    
    if (publicReviews.length === 0) {
      return { rating: 0, count: 0, details: {} };
    }

    const avgRating = (publicReviews.reduce((acc, r) => acc + r.rating, 0) / publicReviews.length).toFixed(1);
    const avgPunctuality = publicReviews.filter(r => r.punctuality_rating)
      .reduce((acc, r) => acc + r.punctuality_rating, 0) / (publicReviews.filter(r => r.punctuality_rating).length || 1);
    const avgInteraction = publicReviews.filter(r => r.interaction_quality_rating)
      .reduce((acc, r) => acc + r.interaction_quality_rating, 0) / (publicReviews.filter(r => r.interaction_quality_rating).length || 1);
    const avgAdherence = publicReviews.filter(r => r.adherence_rating)
      .reduce((acc, r) => acc + r.adherence_rating, 0) / (publicReviews.filter(r => r.adherence_rating).length || 1);

    return {
      rating: avgRating,
      count: publicReviews.length,
      details: {
        punctuality: parseFloat(avgPunctuality.toFixed(1)),
        interaction: parseFloat(avgInteraction.toFixed(1)),
        adherence: parseFloat(avgAdherence.toFixed(1)),
      }
    };
  } catch (err) {
    console.error('Error getting rating stats:', err);
    return { rating: 0, count: 0, details: {} };
  }
}
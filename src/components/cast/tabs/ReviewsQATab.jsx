import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReviewsList from '../../reviews/ReviewsList';
import ReviewSubmissionForm from '../../reviews/ReviewSubmissionForm';
import FanQA from '../FanQA';

export default function ReviewsQATab({ cast, castId }) {
  const [activeSubTab, setActiveSubTab] = useState('reviews');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Sub-tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`pb-3 px-2 font-medium transition-colors ${
            activeSubTab === 'reviews'
              ? 'text-pink-600 border-b-2 border-pink-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          レビュー
        </button>
        <button
          onClick={() => setActiveSubTab('qa')}
          className={`pb-3 px-2 font-medium transition-colors ${
            activeSubTab === 'qa'
              ? 'text-pink-600 border-b-2 border-pink-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Q&A
        </button>
      </div>

      {/* Reviews Section */}
      {activeSubTab === 'reviews' && (
        <div className="space-y-8">
          <ReviewsList castId={castId} />
          <ReviewSubmissionForm castId={castId} onSuccess={() => {}} />
        </div>
      )}

      {/* Q&A Section */}
      {activeSubTab === 'qa' && (
        <FanQA castId={castId} castName={cast.name} />
      )}
    </motion.div>
  );
}
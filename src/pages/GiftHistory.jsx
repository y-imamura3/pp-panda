import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import GiftHistoryEnhanced from '../components/profile/GiftHistoryEnhanced';

export default function GiftHistoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-pink-100 sticky top-14 md:top-20 z-10 shadow-sm">
        <div className="container mx-auto px-3 md:px-4 py-3 md:py-4">
          <Link 
            to={createPageUrl('UserProfile')}
            className="inline-flex items-center gap-1 md:gap-2 text-gray-600 hover:text-pink-500 transition-colors text-sm md:text-base"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            <span>マイページに戻る</span>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-3 md:px-4 py-6 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Page Header */}
          <div className="text-center mb-8 md:mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white text-3xl md:text-4xl mb-4 shadow-lg"
            >
              🎁
            </motion.div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800 mb-2">ギフト履歴</h1>
            <p className="text-gray-600 text-sm md:text-base">あなたの応援の記録</p>
          </div>

          {/* Gift History Component */}
          <GiftHistoryEnhanced />
        </motion.div>
      </div>
    </div>
  );
}
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OshiRemovalModal({ isOpen, onClose, onReregister, onAddToFavorite }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full relative"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🐼</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                推し登録を解除しました
              </h2>
              <p className="text-gray-600">
                また推したくなったら、いつでも戻ってきてね🐼
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={onReregister}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-4 text-base font-bold"
              >
                <Star className="w-5 h-5 mr-2" />
                もう一度推す
              </Button>
              
              <Button
                onClick={onAddToFavorite}
                variant="outline"
                className="w-full border-2 border-pink-300 text-pink-600 py-4 text-base font-bold hover:bg-pink-50"
              >
                <Heart className="w-5 h-5 mr-2" />
                お気に入りに入れる
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
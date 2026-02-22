import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, X, Gift, Phone, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function OshiRegistrationModal({ isOpen, onClose, castName, castId, onGiftClick }) {
  React.useEffect(() => {
    if (isOpen) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen]);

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
              <motion.div
                className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <CheckCircle className="w-10 h-10 text-white" />
              </motion.div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                推し登録完了！
              </h2>
              <p className="text-gray-700 leading-relaxed mb-1">
                これで「{castName}」推しの専用メニューが開きます。
              </p>
              <p className="text-gray-700 leading-relaxed">
                ギフトも予約も、推し専用でスムーズにいけるよ。
              </p>
            </div>

            <div className="space-y-3 mb-4">
              <Button
                onClick={() => {
                  onClose();
                  onGiftClick();
                }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-4 text-base font-bold"
              >
                <Gift className="w-5 h-5 mr-2" />
                ギフトを贈る
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="tel:0357917563"
                  className="flex items-center justify-center gap-2 bg-white border-2 border-pink-300 text-pink-600 py-3 rounded-xl font-bold text-sm hover:bg-pink-50 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  電話で予約
                </a>
                <Link
                  to={`${createPageUrl('Booking')}?cast=${castId}`}
                  className="flex items-center justify-center gap-2 bg-white border-2 border-purple-300 text-purple-600 py-3 rounded-xl font-bold text-sm hover:bg-purple-50 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  WEB予約
                </Link>
              </div>
            </div>

            <p className="text-xs text-gray-500 text-center">
              ※「お気に入り」は"あとで見返す用"／「推し」は"推し活登録"です
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';

const LEVEL_NAMES = ['新人', 'ファン', '常連', 'サポーター', 'VIP', 'レジェンド', 'マスター', '神推し'];

export default function LevelUpNotification({ newLevel, onClose }) {
  React.useEffect(() => {
    // Fire confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden"
          initial={{ scale: 0.5, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0.5, rotate: 10 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-100 opacity-50" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative z-10">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-24 h-24 mx-auto mb-6"
            >
              <Sparkles className="w-24 h-24 text-yellow-500" />
            </motion.div>

            <h2 className="text-3xl font-bold text-gray-800 mb-2">レベルアップ！</h2>
            
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl py-4 px-6 mb-4">
              <p className="text-sm mb-2">あなたのレベル</p>
              <p className="text-5xl font-bold">Lv.{newLevel}</p>
              <p className="text-lg mt-2">{LEVEL_NAMES[newLevel - 1]}</p>
            </div>

            <p className="text-gray-600 mb-6">
              これからも推し活を楽しんでください！
            </p>

            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all"
            >
              ありがとう！
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
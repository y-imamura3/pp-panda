import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

export default function CastPersonalMessage({ castName, message }) {
  if (!message) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl p-6 border-2 border-pink-300 shadow-lg"
    >
      <div className="flex items-center gap-2 mb-4">
        <Heart className="w-6 h-6 text-pink-500" />
        <h3 className="text-lg font-bold text-gray-800">{castName}からのメッセージ</h3>
      </div>
      <p className="text-gray-700 leading-relaxed italic">
        "{message}"
      </p>
    </motion.div>
  );
}
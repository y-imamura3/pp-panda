import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function BookingCTA() {
  return (
    <section className="py-12 md:py-20 bg-gradient-to-b from-white via-pink-50/30 to-white">
      <div className="container mx-auto px-4">
        <motion.div 
          className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="bg-gradient-to-br from-pink-400 via-pink-500 to-rose-500 rounded-3xl p-8 md:p-12 shadow-2xl shadow-pink-300/50 text-center">
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3 md:mb-4">
              心ほどける、まるい時間。
            </h2>
            <p className="text-white/90 text-base md:text-lg mb-6 md:mb-8 leading-relaxed">
              気になるパンダに会いにいきませんか？<br />
              無理な勧誘はありません。あなたのペースで大丈夫です。
            </p>
            <Link
              to={createPageUrl('Booking')}
              className="inline-flex items-center gap-2 bg-white text-pink-600 px-6 md:px-8 py-3 md:py-4 rounded-full font-semibold text-base md:text-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <span className="text-xl">🎋</span>
              予約ページへ進む
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
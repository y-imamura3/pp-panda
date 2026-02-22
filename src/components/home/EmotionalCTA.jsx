import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function EmotionalCTA() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-24 bg-gradient-to-b from-white via-pink-50/30 to-rose-50/20 relative overflow-hidden">
      {/* Background decorations - 笹と縁起物 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0.1, 0.25, 0.1],
              scale: [1, 1.15, 1],
              rotate: [-5, 5, -5]
            }}
            transition={{
              duration: 5 + i,
              repeat: Infinity,
              delay: i * 0.6,
            }}
            style={{
               left: `${15 + i * 15}%`,
               top: `${25 + (i % 2) * 35}%`,
             }}
            >
             <span className="text-4xl">{i % 2 === 0 ? '🎋' : '✨'}</span>
            </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <motion.p 
            className="text-2xl md:text-3xl lg:text-4xl font-medium text-gray-700 leading-relaxed mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            あなたの夜が、<br className="sm:hidden" />
            まるくなりますように。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Link 
              to={createPageUrl('Booking')}
              className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-full font-medium text-lg shadow-lg shadow-pink-200 hover:shadow-xl hover:shadow-pink-300 transition-all duration-300 hover:scale-105 border-2 border-pink-300/30"
            >
              <span>🎋</span>
              パンダに会いにいく
              <span>🐼</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
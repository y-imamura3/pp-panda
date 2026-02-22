import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function HeroSection() {
  const { data: stores = [] } = useQuery({
    queryKey: ['store-info'],
    queryFn: () => base44.entities.StoreInfo.list(),
  });

  const store = stores[0];

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[85vh] md:min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-pink-50 via-white to-white">
      {/* Background Image */}
      <div className="absolute inset-0 opacity-30">
        <img 
          src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/296af237b_ChatGPTImage20262111_27_40.png"
          alt="background"
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>
      
      {/* Floating decorations - 笹と縁起物 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none hidden md:block">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ opacity: 0, y: 100 }}
            animate={{ 
              opacity: [0.2, 0.5, 0.2],
              y: [-15, 15, -15],
              rotate: [-5, 5, -5]
            }}
            transition={{
              duration: 5 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.4,
            }}
            style={{
               left: `${10 + i * 12}%`,
               top: `${15 + (i % 3) * 30}%`,
             }}
            >
             <span className="text-3xl">
               {i % 3 === 0 ? '🎋' : i % 3 === 1 ? '🌿' : '✨'}
             </span>
            </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 pt-12 md:pt-20 pb-6 md:pb-10 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-4 md:gap-8 lg:gap-16">
          {/* Text Content */}
          <motion.div 
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-pink-50 to-rose-50 text-pink-600 px-3 py-1.5 rounded-full text-xs md:text-sm font-medium mb-3 md:mb-6 border border-pink-200/50"
              >
               <span className="text-sm md:text-lg">🎋</span>
               <span>愛される理由が、ここにある</span>
              </motion.div>

            <motion.h1 
              className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-2 md:mb-4 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              心ほどける、まるい時間。
            </motion.h1>

            <motion.p 
              className="text-base md:text-2xl text-pink-600 font-medium mb-4 md:mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              ― 会いに行ける、パンダがいます ―
            </motion.p>

            <motion.div 
              className="flex flex-col gap-3 md:gap-4 justify-center lg:justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {/* 電話ボタン（メイン） */}
              {store?.phone && (
                <a
                  href={`tel:${store.phone}`}
                  className="px-5 py-3 md:px-8 md:py-5 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-full font-bold text-sm md:text-xl shadow-lg shadow-pink-300 hover:shadow-xl hover:shadow-pink-400 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3"
                >
                  <span className="text-xl md:text-2xl">📞</span>
                  <div className="flex flex-col items-start">
                    <span>電話で予約（最短）</span>
                    <span className="text-xs md:text-sm font-normal opacity-90">{store.phone}</span>
                  </div>
                </a>
              )}

              {/* WEB予約ボタン（サブ） */}
              <button 
                onClick={() => scrollToSection('cast')}
                className="px-5 py-2.5 md:px-8 md:py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full font-medium text-sm md:text-lg shadow-lg shadow-purple-200 hover:shadow-xl hover:shadow-purple-300 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
              >
                <span className="text-base md:text-xl">🗓️</span>
                WEB予約
              </button>

              <p className="text-xs md:text-sm text-gray-600 text-center lg:text-left">
                迷ったら電話がいちばん早い。スタッフがすぐご案内します。
              </p>
            </motion.div>
          </motion.div>

          {/* Decorative element */}
          <motion.div 
            className="flex-1 flex justify-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative w-56 md:w-96 lg:w-[450px] h-56 md:h-96 lg:h-[450px]">
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-pink-200 via-pink-100 to-rose-100 rounded-full blur-3xl opacity-60"
                animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              {/* 笹の装飾 */}
              <motion.div
                className="absolute -left-8 top-20"
                animate={{ rotate: [-5, 5, -5] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <span className="text-6xl opacity-50">🎋</span>
              </motion.div>
              <motion.div
                className="absolute -right-8 bottom-20"
                animate={{ rotate: [5, -5, 5] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              >
                <span className="text-6xl opacity-50">🎋</span>
              </motion.div>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ y: [0, -20, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/fd7d65a50_ChatGPTImage20262123_09_02.png"
                    alt="ぽっちゃりパンダ"
                    className="w-full h-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <button 
            onClick={() => scrollToSection('concept')}
            className="text-gray-400 hover:text-pink-400 transition-colors"
          >
            <ChevronDown className="w-8 h-8" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Star, Check } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';

export default function PriceSection() {
  const { data: plans = [], isLoading } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list('order'),
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ja-JP').format(price);
  };

  return (
    <section id="price" className="py-16 md:py-24 bg-gradient-to-b from-white to-pink-50/50">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-pink-600 font-semibold tracking-wider text-xs md:text-sm uppercase">料金</span>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mt-2 md:mt-3 mb-4 md:mb-6">
            シンプルな料金プラン
          </h2>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            お気軽にお楽しみいただけるよう、<br className="hidden sm:inline" />
            わかりやすい料金体系をご用意しています。
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-pink-50 rounded-2xl md:rounded-3xl p-6 md:p-8">
                <Skeleton className="h-4 md:h-6 w-20 mb-3 md:mb-4" />
                <Skeleton className="h-8 md:h-10 w-28 mb-4 md:mb-6" />
                <Skeleton className="h-3 md:h-4 w-full mb-2" />
                <Skeleton className="h-3 md:h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : plans.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                className="relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                {plan.is_popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-lg shadow-pink-200">
                      <Star className="w-4 h-4 fill-current" /> 人気
                    </span>
                  </div>
                )}
                
                <div className={`h-full rounded-2xl md:rounded-3xl p-6 md:p-8 ${
                  plan.is_popular 
                    ? 'bg-gradient-to-br from-pink-100 to-pink-50 border-2 border-pink-300 shadow-lg shadow-pink-200/50' 
                    : 'bg-gradient-to-br from-gray-50 to-white border border-gray-200 shadow-sm'
                } hover:shadow-xl transition-all duration-500`}>
                  <div className="flex items-center gap-2 text-gray-500 mb-2 text-xs md:text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{plan.duration}分</span>
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 md:mb-4">{plan.plan_name}</h3>
                  
                  <div className="mb-4 md:mb-6">
                    <span className="text-3xl md:text-4xl font-bold text-gray-900">¥{formatPrice(plan.price)}</span>
                    <span className="text-gray-500 text-xs md:text-sm block">（税込）</span>
                  </div>
                  
                  {plan.description && (
                    <p className="text-gray-600 text-xs md:text-sm leading-relaxed">
                      {plan.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Default Plans */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
            {[
              { name: 'ショートコース', duration: 60, price: 16000, description: 'まずはお気軽にお試しください' },
              { name: 'スタンダードコース', duration: 90, price: 22000, popular: true, description: '一番人気のコースです。ゆっくりお楽しみいただけます' },
              { name: 'ロングコース', duration: 120, price: 28000, description: 'たっぷり癒されたい方におすすめ' },
            ].map((plan, index) => (
              <motion.div
                key={index}
                className="relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 md:-top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-pink-500 to-pink-600 text-white px-3 md:px-4 py-1 rounded-full text-xs md:text-sm font-semibold flex items-center gap-1 shadow-lg shadow-pink-300">
                      <Star className="w-3 md:w-4 h-3 md:h-4 fill-current" /> 人気
                    </span>
                  </div>
                )}
                
                <div className={`h-full rounded-2xl md:rounded-3xl p-6 md:p-8 ${
                  plan.popular 
                    ? 'bg-gradient-to-br from-pink-100 to-pink-50 border-2 border-pink-300 shadow-lg shadow-pink-200/50' 
                    : 'bg-gradient-to-br from-gray-50 to-white border border-gray-200 shadow-sm'
                } hover:shadow-xl transition-all duration-500`}>
                  <div className="flex items-center gap-2 text-gray-500 mb-2 text-xs md:text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{plan.duration}分</span>
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 md:mb-4">{plan.name}</h3>
                  
                  <div className="mb-4 md:mb-6">
                    <span className="text-3xl md:text-4xl font-bold text-gray-900">¥{formatPrice(plan.price)}</span>
                    <span className="text-gray-500 text-xs md:text-sm block">（税込）</span>
                  </div>
                  
                  <p className="text-gray-600 text-xs md:text-sm leading-relaxed">
                    {plan.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Note */}
        <motion.div 
          className="mt-8 md:mt-12 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="bg-pink-50/50 rounded-2xl p-4 md:p-6 max-w-2xl mx-auto border border-pink-100/50">
            <p className="text-gray-600 text-xs md:text-sm leading-relaxed">
              ※料金は時期により変動する場合があります。確定はご予約時にご案内します。<br />
              ※不安な点はお電話/LINEでお気軽にどうぞ。
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
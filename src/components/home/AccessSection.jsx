import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../../utils';

export default function AccessSection() {
  const { data: stores = [] } = useQuery({
    queryKey: ['store-info'],
    queryFn: () => base44.entities.StoreInfo.list(),
  });

  const store = stores[0];

  return (
    <section id="access" className="py-24 bg-gradient-to-b from-pink-50/30 to-white relative overflow-hidden">
      {/* 笹の装飾 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        <div className="absolute left-0 top-1/4 text-9xl text-pink-400">🎋</div>
        <div className="absolute right-0 bottom-1/4 text-9xl text-pink-400">🎋</div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-pink-500 font-medium tracking-wider text-sm flex items-center justify-center gap-2">
            <span>🎋</span>
            ACCESS
            <span>🎋</span>
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-3 mb-6">
            店舗情報
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <motion.div 
            className="bg-white rounded-3xl shadow-xl shadow-pink-100/30 overflow-hidden border-2 border-pink-100/50"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="grid md:grid-cols-2">
              {/* Info */}
              <div className="p-8 md:p-12 relative">
                {/* 縁起の良い装飾 */}
                <div className="absolute top-4 right-4 text-2xl opacity-20">✨</div>
                <div className="absolute bottom-4 left-4 text-2xl opacity-20">🎋</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-8">
                  {store?.store_name || 'ぽっちゃりパンダ'}
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-pink-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">住所</p>
                      <p className="text-gray-800">
                        {store?.address || 'お電話にてお問い合わせください'}
                      </p>
                    </div>
                  </div>

                  {store?.phone && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Phone className="w-5 h-5 text-pink-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500 mb-2">電話番号</p>
                        <a
                         href={`tel:${store.phone}`}
                         className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white px-4 py-3 rounded-xl font-bold text-lg active:scale-95 md:hover:shadow-lg md:hover:shadow-pink-300 transition-all"
                        >
                         <Phone className="w-5 h-5" />
                         {store.phone}
                        </a>
                        <p className="text-xs text-gray-500 mt-2">📞 受付時間（電話対応）{store.business_hours || '11:00〜20:00'}</p>
                      </div>
                    </div>
                  )}

                  {store?.business_hours && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Clock className="w-5 h-5 text-pink-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">サービス提供時間</p>
                        <p className="text-gray-800">{store.business_hours}</p>
                      </div>
                    </div>
                  )}

                  {store?.access && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-pink-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">アクセス</p>
                        <p className="text-gray-800">{store.access}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Booking Buttons */}
                <div className="mt-10 space-y-3">
                  <div>
                    <a
                      href={createPageUrl('Booking')}
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-4 rounded-2xl font-medium flex items-center justify-center gap-3 active:scale-95 md:hover:from-purple-600 md:hover:to-purple-700 transition-all duration-300 shadow-lg shadow-purple-200"
                    >
                      🗓️ WEB予約
                    </a>
                    <p className="text-xs text-gray-500 mt-2 text-center">24時間受付中</p>
                  </div>
                  {store?.line_id && (
                    <div>
                      <a
                        href={`https://line.me/R/ti/p/${store.line_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-[#06C755] text-white px-6 py-4 rounded-2xl font-medium flex items-center justify-center gap-3 active:scale-95 md:hover:bg-[#05b04c] transition-all duration-300 shadow-lg shadow-green-200"
                      >
                        <MessageCircle className="w-6 h-6" />
                        LINEでお問い合わせ
                      </a>
                      <p className="text-xs text-gray-500 mt-2 text-center">空き確認・質問はLINEが早い</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Decoration - 笹と縁起物 */}
              <div className="hidden md:block bg-gradient-to-br from-pink-100 via-rose-100 to-orange-100 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 bg-white/30 rounded-full blur-3xl" />
                  <span className="absolute text-9xl opacity-40">🎋</span>
                </div>
                <div className="absolute top-4 right-4 text-4xl opacity-30">✨</div>
                <div className="absolute bottom-4 left-4 text-4xl opacity-30">🐼</div>
                <div className="absolute inset-0 bg-gradient-to-t from-pink-200/50 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
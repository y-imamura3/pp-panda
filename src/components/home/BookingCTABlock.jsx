import React from 'react';
import { Phone, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function BookingCTABlock() {
  const { data: stores = [] } = useQuery({
    queryKey: ['store-info'],
    queryFn: () => base44.entities.StoreInfo.list(),
  });

  const store = stores[0];

  return (
    <section className="py-16 bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border-2 border-pink-200 p-8 md:p-12"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              迷ったら、電話がいちばん早い。
            </h2>
            <p className="text-gray-600 text-lg mb-2">
              はじめてでも大丈夫。スタッフがすぐご案内します。
            </p>
            <p className="text-pink-600 text-sm font-medium">
              ✦ 強い勧誘はしません。あなたのペースでOKです。
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {/* 電話ボタン */}
            {store?.phone && (
              <a
                href={`tel:${store.phone}`}
                className="flex flex-col items-center justify-center bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-2xl py-7 px-6 shadow-lg active:scale-95 md:hover:scale-105 transition-all"
              >
                <Phone className="w-9 h-9 mb-3" />
                <span className="text-xl font-bold mb-1">今すぐ電話</span>
                <span className="text-2xl md:text-3xl font-bold tracking-wider">{store.phone}</span>
              </a>
            )}

            {/* WEB予約ボタン */}
            <Link
              to={createPageUrl('Booking')}
              className="flex flex-col items-center justify-center bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-2xl py-7 px-6 shadow-lg active:scale-95 md:hover:scale-105 transition-all"
            >
              <Calendar className="w-9 h-9 mb-3" />
              <span className="text-xl font-bold mb-1">WEB予約</span>
              <span className="text-lg md:text-xl">24時間受付中</span>
            </Link>
          </div>

          {store?.business_hours && (
            <div className="text-center">
              <p className="text-sm text-gray-600">
                📞 受付時間（電話対応）{store.business_hours}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
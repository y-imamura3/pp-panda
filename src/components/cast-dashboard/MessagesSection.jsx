import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { MessageSquare, Mail, Phone } from 'lucide-react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function MessagesSection({ castId }) {
  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['castBookingsWithMessages', castId],
    queryFn: async () => {
      const allBookings = await base44.entities.Booking.list();
      return allBookings
        .filter(b => b.cast_id === castId && b.customer_message)
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-600">読み込み中...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">顧客メッセージ</h1>
        <p className="text-gray-600">予約時に顧客から届いたメッセージを確認できます</p>
      </div>

      {bookings.length === 0 ? (
        <Card className="p-12 text-center border-pink-100">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">メッセージはまだ届いていません</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, idx) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="p-6 border-pink-100 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-800">{booking.customer_name}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        {booking.customer_email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {booking.customer_phone}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p className="font-semibold text-gray-800">
                      {format(new Date(booking.created_date), 'yyyy/M/d HH:mm', { locale: ja })}
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-4">
                  <p className="text-xs text-blue-600 font-semibold mb-2">メッセージ</p>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {booking.customer_message}
                  </p>
                </div>

                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">予約日時</p>
                      <p className="font-semibold text-gray-800">
                        {booking.booking_date} {booking.booking_time}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-600">予約金額</p>
                      <p className="font-semibold text-gray-800">¥{booking.total_price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Send, Calendar, Clock, MessageSquare, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

export default function GiftPurchaseModal({ gift, cast, onClose }) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(null);
  const [deliveryTime, setDeliveryTime] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  const { data: currentUser } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const getGiftToast = (giftId) => {
    const toastMessages = {
      'bamboo': '🐾肉球が届いた！',
      'nikukyustamp': '🐾肉球が届いた！',
      'sasanosashire': '🎋笹の差し入れ！',
      'tea': '🥟ぱんだまん補給！',
      'pandamanhokyuu': '🥟ぱんだまん補給！',
      'hottoiiki': '☕ほっと一息！',
      'dango': '✨きらきらごほうび！',
      'kirakiragohoubi': '✨きらきらごほうび！',
      'poyoencore': '🎵ぽよん応援コール！',
      'flower': '💐お花の気持ち！',
      'fuwafuwahug': '🤗ふわふわハグ！',
      'wholehearted': '🐼💕まるごと推し宣言！',
      'pandanoomamori': '🎴パンダの守り！',
      'sake': '🌙💖月まで届くハート！',
      'gohobiohmori': '🎊ごほうび大盛り！',
      'secret': '🎁秘密の贈り物！',
      'shiawasemantann': '🌟しあわせ満タン！',
    };
    return toastMessages[giftId] || '🎁ギフトを送信しました！';
  };

  const { mutate: sendGift, isLoading } = useMutation({
    mutationFn: async (giftData) => {
      // ポイント残高チェック
      const currentPoints = await base44.entities.PPPoint.filter({ user_email: giftData.from_email });
      const currentBalance = currentPoints[0]?.balance || 0;
      
      if (currentBalance < giftData.points) {
        throw new Error('ポイント残高が不足しています');
      }

      // ギフト送信
      const gift = await base44.entities.Gift.create(giftData);

      // ポイント消費
      const newBalance = currentBalance - giftData.points;
      await base44.entities.PPPoint.update(currentPoints[0].id, {
        balance: newBalance,
        total_gifted: (currentPoints[0].total_gifted || 0) + giftData.points,
      });

      // 履歴保存
      await base44.entities.PPPointTransaction.create({
        user_email: giftData.from_email,
        transaction_type: 'gift',
        amount: -giftData.points,
        balance_after: newBalance,
        description: `ギフト送信: ${giftData.gift_type}`,
        related_entity_id: gift.id,
        related_entity_type: 'gift',
      });

      return gift;
    },
    onSuccess: (data) => {
      toast.success(getGiftToast(gift.gift_id));
      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      queryClient.invalidateQueries({ queryKey: ['sentGifts'] });
      queryClient.invalidateQueries({ queryKey: ['ppPointTransactions'] });
      onClose();
    },
    onError: (error) => {
      toast.error('ギフトの送信に失敗しました。', { description: error.message });
    },
  });

  const handleSend = () => {
    let finalDeliveryDate = null;
    if (isScheduling && deliveryDate) {
      finalDeliveryDate = new Date(deliveryDate);
      if (deliveryTime) {
        const [hours, minutes] = deliveryTime.split(':');
        finalDeliveryDate.setHours(parseInt(hours), parseInt(minutes));
      }
    }

    sendGift({
      from_email: currentUser.email,
      cast_id: cast.id,
      gift_type: gift.gift_id,
      points: gift.points,
      message: message || null,
      status: finalDeliveryDate ? 'scheduled' : 'sent',
      delivery_date: finalDeliveryDate ? finalDeliveryDate.toISOString() : null,
    });
  };
  
  const timeSlots = Array.from({ length: 24 * 2 }, (_, i) => {
    const hour = Math.floor(i / 2);
    const minute = (i % 2) * 30;
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gradient-to-br from-pink-50 to-white rounded-3xl max-w-lg w-full shadow-2xl border border-pink-200"
      >
        {/* Header */}
        <div className="p-6 flex justify-between items-start">
          <div>
            <p className="text-sm text-pink-600 font-semibold">ギフトを贈る</p>
            <h2 className="text-2xl font-bold text-gray-800">{gift.name}</h2>
            <p className="text-gray-600">To: {cast.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors"><X /></button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 space-y-6">
          {/* Message */}
          <div className="space-y-2">
            <label className="font-semibold text-gray-700 flex items-center gap-2"><MessageSquare className="text-pink-500"/>メッセージ (任意)</label>
            <Textarea 
              placeholder={`${cast.name}さんへ、応援の気持ちを伝えよう！`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="bg-white"
            />
          </div>

          {/* Scheduling */}
          <div className="space-y-3">
             <label className="font-semibold text-gray-700 flex items-center gap-2"><Calendar className="text-pink-500"/>配達日時</label>
            <Button variant={isScheduling ? "secondary" : "outline"} onClick={() => setIsScheduling(!isScheduling)} className="w-full">
              {isScheduling ? '配達日時を指定中' : '未来の日時を指定してサプライズ！'}
            </Button>

            <AnimatePresence>
            {isScheduling && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/50 p-4 rounded-lg border"
              >
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {deliveryDate ? format(deliveryDate, 'PPP') : <span>日付を選択</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={deliveryDate}
                      onSelect={setDeliveryDate}
                      initialFocus
                      disabled={{ before: new Date() }}
                    />
                  </PopoverContent>
                </Popover>
                <select 
                  value={deliveryTime} 
                  onChange={e => setDeliveryTime(e.target.value)} 
                  className="w-full p-2 border border-gray-300 rounded-md bg-white"
                  disabled={!deliveryDate}
                >
                  <option value="">時間を選択</option>
                  {timeSlots.map(time => <option key={time} value={time}>{time}</option>)}
                </select>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
          
          {/* Footer */}
          <div className="pt-6 border-t border-pink-200/50 flex flex-col gap-3">
            <Button onClick={handleSend} disabled={isLoading} size="lg" className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-lg">
              {isLoading ? <Loader2 className="animate-spin"/> : <Send className="mr-2"/>}
              {isScheduling && deliveryDate ? `予約する (${gift.points.toLocaleString()} pt)` : `今すぐ贈る (${gift.points.toLocaleString()} pt)`}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
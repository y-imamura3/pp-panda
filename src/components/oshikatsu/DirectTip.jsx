import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Coins, Zap, X, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const QUICK_AMOUNTS = [300, 500, 1000, 3000, 5000, 10000];

export default function DirectTip({ cast, onClose }) {
  const [tipAmount, setTipAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: ppPoints } = useQuery({
    queryKey: ['ppPoints', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return { balance: 0 };
      const points = await base44.entities.PPPoint.filter({ user_email: currentUser.email });
      return points[0] || { balance: 0 };
    },
    enabled: !!currentUser,
  });

  const sendTipMutation = useMutation({
    mutationFn: async ({ amount, message }) => {
      // Create gift record
      await base44.entities.Gift.create({
        from_email: currentUser.email,
        cast_id: cast.id,
        gift_type: 'tip',
        points: amount,
        message: message || null,
        status: 'sent',
      });

      // Update user's PP balance
      const newBalance = (ppPoints?.balance || 0) - amount;
      if (ppPoints?.id) {
        await base44.entities.PPPoint.update(ppPoints.id, {
          balance: newBalance,
          total_gifted: (ppPoints.total_gifted || 0) + amount,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      queryClient.invalidateQueries({ queryKey: ['sentGifts'] });
      queryClient.invalidateQueries({ queryKey: ['gifts', cast.id] });
      toast.success(`💝 ${cast.name}さんへ応援が届いた！`);
      onClose();
    },
    onError: (error) => {
      toast.error('投げ銭の送信に失敗しました');
      console.error('Tip error:', error);
    },
  });

  const handleSendTip = async () => {
    const amount = parseInt(tipAmount);
    
    if (!amount || amount <= 0) {
      toast.error('金額を入力してください');
      return;
    }

    if (amount > (ppPoints?.balance || 0)) {
      toast.error('ポイントが足りません');
      return;
    }

    if (amount < 100) {
      toast.error('最低100ポイントから送れます');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendTipMutation.mutateAsync({ amount, message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickAmount = (amount) => {
    setTipAmount(amount.toString());
  };

  const canAfford = (amount) => {
    return (ppPoints?.balance || 0) >= amount;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Coins className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">投げ銭</h2>
                <p className="text-sm opacity-90">{cast.name}を応援</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="hover:bg-white/20 p-2 rounded-lg transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Balance Display */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200">
            <p className="text-sm text-gray-600 mb-1">PP残高</p>
            <p className="text-3xl font-bold text-amber-600">
              {(ppPoints?.balance || 0).toLocaleString()} PP
            </p>
          </div>

          {/* Quick Amount Buttons */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              金額を選ぶ
            </label>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_AMOUNTS.map((amount) => (
                <motion.button
                  key={amount}
                  onClick={() => handleQuickAmount(amount)}
                  disabled={!canAfford(amount)}
                  whileHover={canAfford(amount) ? { scale: 1.05 } : {}}
                  whileTap={canAfford(amount) ? { scale: 0.95 } : {}}
                  className={`p-3 rounded-xl font-bold transition-all ${
                    tipAmount === amount.toString()
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg'
                      : canAfford(amount)
                      ? 'bg-white border-2 border-amber-200 hover:border-amber-400 text-gray-800'
                      : 'bg-gray-100 border-2 border-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {amount.toLocaleString()} PP
                </motion.button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              または、カスタム金額
            </label>
            <div className="relative">
              <Input
                type="number"
                value={tipAmount}
                onChange={(e) => setTipAmount(e.target.value)}
                placeholder="100〜"
                min="100"
                className="text-lg font-semibold pr-12"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                PP
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">※最低100PPから</p>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              メッセージ（任意）
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 100))}
              placeholder="応援メッセージを添える..."
              maxLength={100}
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">{message.length}/100</p>
          </div>

          {/* Warning */}
          {tipAmount && parseInt(tipAmount) > (ppPoints?.balance || 0) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900">PPが足りません</p>
                <p className="text-xs text-red-700 mt-1">
                  残高: {(ppPoints?.balance || 0).toLocaleString()} PP
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              キャンセル
            </Button>
            <Button
              onClick={handleSendTip}
              disabled={
                isSubmitting || 
                !tipAmount || 
                parseInt(tipAmount) < 100 ||
                parseInt(tipAmount) > (ppPoints?.balance || 0)
              }
              className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-500 hover:to-orange-600 disabled:opacity-50"
            >
              {isSubmitting ? (
                '送信中...'
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  投げ銭を送る
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
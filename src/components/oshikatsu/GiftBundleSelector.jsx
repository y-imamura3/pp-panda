import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Plus, Minus, Gift } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const MESSAGE_TEMPLATES = [
  '今日もおつかれさま',
  '会えてうれしかった',
  '応援してるよ',
  'いつもありがとう',
  'また会いたいな',
  '笑顔をありがとう',
];

export default function GiftBundleSelector({ castId, ppBalance, onSendGift, onClose }) {
  const [selectedGifts, setSelectedGifts] = useState({}); // { giftId: quantity }
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState('select'); // 'select' or 'confirm'

  const { data: giftTypes = [], isLoading: isLoadingGifts } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list('order'),
  });

  const totalPoints = Object.entries(selectedGifts).reduce((sum, [giftId, qty]) => {
    const gift = giftTypes.find(g => g.gift_id === giftId);
    return sum + (gift?.points || 0) * qty;
  }, 0);

  const selectedCount = Object.values(selectedGifts).reduce((sum, qty) => sum + qty, 0);
  const canAfford = totalPoints > 0 && ppBalance >= totalPoints;

  const handleAddGift = (giftId) => {
    const gift = giftTypes.find(g => g.gift_id === giftId);
    if (gift && ppBalance >= totalPoints + gift.points) {
      setSelectedGifts(prev => ({
        ...prev,
        [giftId]: (prev[giftId] || 0) + 1
      }));
    }
  };

  const handleRemoveGift = (giftId) => {
    setSelectedGifts(prev => {
      const newState = { ...prev };
      if (newState[giftId] <= 1) {
        delete newState[giftId];
      } else {
        newState[giftId] -= 1;
      }
      return newState;
    });
  };

  const handleProceedToMessage = () => {
    if (selectedCount > 0) {
      setStep('confirm');
    }
  };

  const handleSendGifts = async () => {
    if (selectedCount === 0 || !canAfford) {
      toast.error('ポイント残高が不足しています');
      return;
    }

    setIsLoading(true);
    try {
      for (const [giftId, qty] of Object.entries(selectedGifts)) {
        for (let i = 0; i < qty; i++) {
          await onSendGift({
            gift_type: giftId,
            points: giftTypes.find(g => g.gift_id === giftId).points,
            message: message || null,
            cast_id: castId
          });
        }
      }
      toast.success('🎁✨ ギフトセットが届いた！');
      setSelectedGifts({});
      setMessage('');
      setStep('select');
      onClose();
    } catch (error) {
      toast.error(error.message || 'ギフトの送信に失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <motion.div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-pink-400 to-pink-500 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Gift className="w-6 h-6" />
            応援ギフトセット
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-lg transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Balance Info */}
          <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
            <p className="text-sm text-gray-600">PP残高</p>
            <p className="text-3xl font-bold text-pink-600">{ppBalance.toLocaleString()} PP</p>
          </div>

          {/* Step 1: Select Gifts */}
          {step === 'select' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <h3 className="font-semibold text-gray-800">ギフトを選ぶ（複数選択可）</h3>
              {isLoadingGifts ? (
                <div className="text-center py-8 text-gray-500">読み込み中...</div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {giftTypes.map((gift) => {
                  const quantity = selectedGifts[gift.gift_id] || 0;
                  const canAffordOne = ppBalance >= totalPoints + gift.points;
                  
                  return (
                    <motion.div
                      key={gift.gift_id}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        quantity > 0
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 bg-white hover:border-pink-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="text-4xl">{gift.icon}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{gift.name}</p>
                          <p className="text-pink-600 font-bold">{gift.points} PP</p>
                        </div>
                      </div>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRemoveGift(gift.gift_id)}
                          disabled={quantity === 0}
                          className="p-1.5 rounded-lg border border-gray-300 hover:border-red-400 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="flex-1 text-center font-semibold min-w-[2rem]">
                          {quantity}
                        </span>
                        <button
                          onClick={() => handleAddGift(gift.gift_id)}
                          disabled={!canAffordOne}
                          className="p-1.5 rounded-lg border border-gray-300 hover:border-green-400 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              )}

              {/* Summary */}
              {selectedCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">選択数</p>
                      <p className="text-2xl font-bold text-gray-800">{selectedCount}個</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">合計</p>
                      <p className="text-2xl font-bold text-pink-600">{totalPoints.toLocaleString()} PP</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Step 2: Add Message */}
          {step === 'confirm' && selectedCount > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              {/* Summary */}
              <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
                <p className="text-sm text-gray-600 mb-2">セット内容</p>
                <div className="space-y-2">
                  {Object.entries(selectedGifts).map(([giftId, qty]) => {
                    const gift = giftTypes.find(g => g.gift_id === giftId);
                    return (
                      <div key={giftId} className="flex items-center justify-between">
                        <span>{gift.icon} {gift.name} × {qty}</span>
                        <span className="font-semibold text-pink-600">{gift.points * qty} PP</span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-pink-200 mt-2 pt-2 flex justify-between font-bold">
                  <span>合計</span>
                  <span className="text-pink-600">{totalPoints.toLocaleString()} PP</span>
                </div>
              </div>

              {/* Message Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  メッセージを添える（任意）
                </label>
                
                {/* Templates */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {MESSAGE_TEMPLATES.map((template) => (
                    <motion.button
                      key={template}
                      onClick={() => setMessage(template)}
                      className={`text-xs p-2 rounded-lg border transition-all ${
                        message === template
                          ? 'border-pink-400 bg-pink-50 text-pink-600 font-medium'
                          : 'border-gray-200 bg-white hover:border-pink-300'
                      }`}
                      whileHover={{ scale: 1.02 }}
                    >
                      {template}
                    </motion.button>
                  ))}
                </div>

                {/* Custom Message */}
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 100))}
                  maxLength={100}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent resize-none text-sm"
                  rows={2}
                  placeholder="カスタムメッセージを入力..."
                />
                <p className="text-xs text-gray-500 mt-1">{message.length}/100</p>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={step === 'confirm' ? () => setStep('select') : onClose}
              className="flex-1"
            >
              {step === 'confirm' ? '戻る' : 'キャンセル'}
            </Button>
            {step === 'select' && selectedCount > 0 && (
              <Button
                onClick={handleProceedToMessage}
                className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white"
              >
                次へ
              </Button>
            )}
            {step === 'confirm' && (
              <Button
                onClick={handleSendGifts}
                disabled={isLoading || !canAfford}
                className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white disabled:opacity-50"
              >
                {isLoading ? '届けています...' : `セットを届ける (${selectedCount}個)`}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
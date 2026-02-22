import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';

const GIFTS = [
  { id: 'bamboo', name: '笹の差し入れ', points: 300, icon: '🍃', description: '笹から作られる優しい応援' },
  { id: 'tea', name: 'ほっと一息', points: 500, icon: '☕', description: 'あたたかい気持ちをお届け' },
  { id: 'dango', name: 'おだんごタイム', points: 1000, icon: '🍡', description: 'パンダの好物で応援' },
  { id: 'flower', name: 'お花の気持ち', points: 2000, icon: '🌸', description: 'きれいな心をお届け' },
  { id: 'wholehearted', name: 'まるごと応援', points: 5000, icon: '🐼', description: 'まるっと応援ギフト' },
];

const MESSAGE_TEMPLATES = [
  '今日もおつかれさま',
  '会えてうれしかった',
  '応援してるよ',
  'いつもありがとう',
];

export default function GiftSelector({ castId, ppBalance, onSendGift, onClose }) {
  const [selectedGift, setSelectedGift] = useState(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState('select'); // 'select' or 'confirm'

  const canAffordGift = selectedGift && ppBalance >= selectedGift.points;

  const handleSelectGift = (gift) => {
    if (ppBalance >= gift.points) {
      setSelectedGift(gift);
      setMessage('');
      setStep('confirm');
    }
  };

  const handleSendGift = async () => {
    if (!selectedGift || !canAffordGift) return;
    
    setIsLoading(true);
    try {
      await onSendGift({
        gift_type: selectedGift.id,
        points: selectedGift.points,
        message: message || null,
        cast_id: castId
      });
      setSelectedGift(null);
      setMessage('');
      setStep('select');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSelect = () => {
    setStep('select');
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
          <h2 className="text-2xl font-bold">応援ギフトを送る</h2>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-lg transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Balance Info */}
          <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
            <p className="text-sm text-gray-600">現在のPPポイント</p>
            <p className="text-3xl font-bold text-pink-600">{ppBalance.toLocaleString()} pt</p>
          </div>

          {/* Step 1: Select Gift */}
          {step === 'select' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <h3 className="font-semibold text-gray-800">金額を選ぶ</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GIFTS.map((gift) => {
                  const canAfford = ppBalance >= gift.points;
                  return (
                    <motion.button
                      key={gift.id}
                      onClick={() => canAfford && handleSelectGift(gift)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        canAfford
                          ? 'border-gray-200 hover:border-pink-400 bg-white hover:bg-pink-50'
                          : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                      }`}
                      whileHover={canAfford ? { scale: 1.02 } : {}}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-4xl">{gift.icon}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{gift.name}</p>
                          <p className="text-xs text-gray-600">{gift.description}</p>
                          <p className="text-pink-600 font-bold mt-1">{gift.points} pt</p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 2: Add Message */}
          {step === 'confirm' && selectedGift && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {/* Selected Gift Summary */}
              <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
                <p className="text-xs text-gray-600 mb-2">選択されたギフト</p>
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{selectedGift.icon}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{selectedGift.name}</p>
                    <p className="text-pink-600 font-bold">{selectedGift.points} pt</p>
                  </div>
                </div>
              </div>

              {/* Message Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  💌 パンダへの感謝メッセージ（任意）
                </label>
                <p className="text-xs text-gray-600 mb-3">
                  あなたの気持ちを一言添えて届けましょう ✨
                </p>
                
                {/* Templates */}
                <div className="grid grid-cols-2 gap-2 mb-3">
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
                      whileTap={{ scale: 0.98 }}
                    >
                      {template}
                    </motion.button>
                  ))}
                </div>

                {/* Custom Message Input */}
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 100))}
                  maxLength={100}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent resize-none text-sm"
                  rows={3}
                  placeholder="例: 今日もお疲れさま！いつも癒されてます✨"
                />
                <p className="text-xs text-gray-500 mt-1">{message.length}/100 文字</p>
              </div>

              {/* Thank You Note */}
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg p-4 border border-amber-200">
                <p className="text-xs text-amber-800">
                  💛 感謝のメッセージはパンダに届き、お礼の返信が届くこともあります
                </p>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={step === 'confirm' ? handleBackToSelect : onClose}
              className="flex-1"
            >
              {step === 'confirm' ? '戻る' : 'キャンセル'}
            </Button>
            {step === 'select' && (
              <Button
                variant="outline"
                className="flex-1"
              >
                スキップ
              </Button>
            )}
            {step === 'confirm' && (
              <Button
                onClick={handleSendGift}
                disabled={isLoading || !canAffordGift}
                className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white disabled:opacity-50"
              >
                {isLoading ? '届けています...' : `このギフトを届ける`}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, CreditCard, AlertCircle } from 'lucide-react';

const CHARGE_OPTIONS = [
  { amount: 1000, label: '¥1,000', points: 1000 },
  { amount: 3000, label: '¥3,000', points: 3000 },
  { amount: 5000, label: '¥5,000', points: 5000 },
  { amount: 10000, label: '¥10,000', points: 10000 },
  { amount: 30000, label: '¥30,000', points: 30000 },
  { amount: 50000, label: '¥50,000', points: 50000 },
];

export default function PPPointCharger({ onClose, onChargeSuccess }) {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCharge = async () => {
    if (!selectedAmount) return;
    
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/stripe-checkout-pppoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: selectedAmount.amount, points: selectedAmount.points })
      });

      if (!response.ok) throw new Error('チャージに失敗しました');
      
      const { url } = await response.json();
      window.location.href = url;
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <motion.div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-400 to-pink-500 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">PP応援チャージ</h2>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-lg transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info */}
          <div className="bg-pink-50 rounded-lg p-4 border border-pink-200 flex gap-3">
            <AlertCircle className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-700">
              <span className="font-semibold">1PP = 1円</span>でパンダへの応援ギフトを送れます
            </p>
          </div>

          {/* Amount Selection */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">チャージ金額を選ぶ</h3>
            <div className="grid grid-cols-2 gap-3">
              {CHARGE_OPTIONS.map((option) => (
                <motion.button
                  key={option.amount}
                  onClick={() => setSelectedAmount(option)}
                  className={`p-4 rounded-lg border-2 transition-all font-semibold text-center ${
                    selectedAmount?.amount === option.amount
                      ? 'border-pink-500 bg-pink-50 text-pink-600'
                      : 'border-gray-200 bg-white text-gray-800 hover:border-pink-300'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-lg">{option.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{option.points} PP</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Selected Amount Summary */}
          {selectedAmount && (
            <motion.div
              className="bg-gradient-to-r from-pink-50 to-pink-100 rounded-lg p-4 border border-pink-200"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-sm text-gray-600">チャージ金額</p>
              <p className="text-3xl font-bold text-pink-600">{selectedAmount.label}</p>
              <p className="text-sm text-gray-600 mt-2">= {selectedAmount.points} PP（パンダポイント）</p>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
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
              onClick={handleCharge}
              disabled={!selectedAmount || isLoading}
              className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              {isLoading ? 'チャージ中...' : 'チャージする'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X, Plus, Minus, Send, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function GiftCart({ cart, onUpdateQuantity, onRemove, onCheckout, onClose, ppBalance }) {
  const [message, setMessage] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const totalPoints = cart.reduce((sum, item) => sum + (item.gift.points * item.quantity), 0);
  const canAfford = ppBalance >= totalPoints;

  const handleCheckout = () => {
    if (!canAfford) return;
    setShowConfirmation(true);
  };

  const confirmSend = () => {
    onCheckout(message);
  };

  if (cart.length === 0) {
    return (
      <div className="fixed bottom-20 right-4 md:bottom-4 z-40">
        <div className="bg-white rounded-full shadow-lg p-3 border-2 border-gray-200">
          <ShoppingCart className="w-6 h-6 text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Cart Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={onClose}
        className="fixed bottom-20 right-4 md:bottom-4 z-40 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-full shadow-2xl p-4 hover:shadow-pink-300 transition-all"
      >
        <ShoppingCart className="w-6 h-6" />
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
          {cart.reduce((sum, item) => sum + item.quantity, 0)}
        </span>
      </motion.button>

      {/* Cart Modal */}
      <AnimatePresence>
        {!showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-6 border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-6 h-6 text-pink-500" />
                  <h2 className="text-2xl font-bold">ギフトカート</h2>
                </div>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.map((item, index) => (
                  <div key={index} className="bg-gray-50 rounded-2xl p-4 flex items-center gap-4">
                    <div className="text-4xl">{item.gift.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{item.gift.name}</h3>
                      <p className="text-sm text-gray-600">{item.cast.name}へ</p>
                      <p className="text-pink-600 font-semibold">{item.gift.points.toLocaleString()} pt × {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                        className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onRemove(index)}
                        className="ml-2 w-8 h-8 bg-red-50 rounded-full flex items-center justify-center hover:bg-red-100 text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Message */}
                <div className="mt-6">
                  <label className="font-semibold text-gray-700 mb-2 block">メッセージ (任意)</label>
                  <Textarea
                    placeholder="応援の気持ちを伝えよう！"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-600">合計</span>
                  <span className="text-2xl font-bold text-pink-600">{totalPoints.toLocaleString()} pt</span>
                </div>
                <div className="flex justify-between items-center mb-4 text-sm">
                  <span className="text-gray-600">所持ポイント</span>
                  <span className={ppBalance >= totalPoints ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                    {ppBalance.toLocaleString()} pt
                  </span>
                </div>
                {!canAfford && (
                  <p className="text-red-600 text-sm mb-4 text-center">⚠️ ポイントが足りません</p>
                )}
                <Button
                  onClick={handleCheckout}
                  disabled={!canAfford}
                  className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white text-lg py-6"
                >
                  <Send className="mr-2" />
                  確認画面へ進む
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Confirmation Modal */}
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl max-w-md w-full p-8"
            >
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🎁</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">ギフトを贈りますか？</h3>
                <p className="text-gray-600">この操作は取り消せません</p>
              </div>

              <div className="bg-pink-50 rounded-2xl p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ギフト数</span>
                    <span className="font-bold">{cart.reduce((sum, item) => sum + item.quantity, 0)}個</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">合計ポイント</span>
                    <span className="text-xl font-bold text-pink-600">{totalPoints.toLocaleString()} pt</span>
                  </div>
                  {message && (
                    <div className="pt-2 border-t">
                      <span className="text-gray-600 text-sm">メッセージ</span>
                      <p className="text-sm text-gray-800 mt-1">{message}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmation(false)}
                  className="py-6"
                >
                  キャンセル
                </Button>
                <Button
                  onClick={confirmSend}
                  className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white py-6"
                >
                  <Send className="mr-2" />
                  贈る
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

const GIFT_INFO = {
  bamboo: { name: '笹の差し入れ', icon: '🍃', points: 300 },
  tea: { name: 'ほっと一息', icon: '☕', points: 500 },
  dango: { name: 'おだんごタイム', icon: '🍡', points: 1000 },
  flower: { name: 'お花の気持ち', icon: '🌸', points: 2000 },
  charm: { name: 'お守りの灯り', icon: '🕯️', points: 3000 },
  wholehearted: { name: 'まるごと応援', icon: '🐼', points: 5000 },
  national: { name: '国民的推し', icon: '👑', points: 10000 },
};

const RESPONSE_TEMPLATES = {
  grateful: '温かいご応援をありがとうございます。すごく励みになります。',
  excited: 'こんな素敵なギフスがもらえて、嬉しくてたまりません！',
  touched: 'こんなに想ってくれるなんて…本当にありがとう。大切にします。',
  looking_forward: 'いつもの応援、本当に感謝してます。次また会いましょう。',
};

export default function CastGiftReceived({ castId }) {
  const [respondingGiftId, setRespondingGiftId] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const queryClient = useQueryClient();

  const { data: gifts = [] } = useQuery({
    queryKey: ['cast-gifts', castId],
    queryFn: () => base44.entities.Gift.filter({ cast_id: castId }, '-created_date'),
    enabled: !!castId,
  });

  const { data: castData } = useQuery({
    queryKey: ['cast', castId],
    queryFn: async () => {
      const casts = await base44.entities.Cast.list();
      return casts.find(c => c.id === castId);
    },
    enabled: !!castId,
  });

  const respondMutation = useMutation({
    mutationFn: async ({ giftId, response, template }) => {
      await base44.entities.Gift.update(giftId, {
        cast_response: response,
        cast_response_template: template,
        status: 'responded',
      });
    },
    onSuccess: () => {
      toast.success('お礼メッセージを送りました');
      setRespondingGiftId(null);
      setSelectedTemplate(null);
      queryClient.invalidateQueries({ queryKey: ['cast-gifts', castId] });
    },
    onError: () => {
      toast.error('メッセージの送信に失敗しました');
    },
  });

  const unrespondedGifts = gifts.filter(g => !g.cast_response);
  const totalPoints = gifts.reduce((sum, g) => sum + g.points, 0);

  const handleSendResponse = (giftId, template) => {
    const response = RESPONSE_TEMPLATES[template];
    respondMutation.mutate({
      giftId,
      response,
      template,
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">受け取ったギフト</p>
                <p className="text-3xl font-bold text-pink-600">{gifts.length}</p>
              </div>
              <Gift className="w-12 h-12 text-pink-300" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">応援総額</p>
                <p className="text-3xl font-bold text-purple-600">¥{totalPoints.toLocaleString()}</p>
              </div>
              <span className="text-4xl">💰</span>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">返信待ち</p>
                <p className="text-3xl font-bold text-amber-600">{unrespondedGifts.length}</p>
              </div>
              <MessageSquare className="w-12 h-12 text-amber-300" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Gift List */}
      {gifts.length === 0 ? (
        <Card className="p-8 text-center bg-pink-50 border-pink-200">
          <Gift className="w-12 h-12 text-pink-200 mx-auto mb-4" />
          <p className="text-gray-600">まだギフトを受け取っていません</p>
          <p className="text-sm text-gray-500 mt-2">ファンからの応援ギフトがここに表示されます</p>
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
            <Gift className="w-5 h-5" />
            受け取ったギフト
          </h3>
          {gifts.map((gift, index) => {
            const giftInfo = GIFT_INFO[gift.gift_type];
            const isResponding = respondingGiftId === gift.id;

            return (
              <motion.div
                key={gift.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`p-6 border-2 transition-all ${
                  gift.cast_response
                    ? 'bg-white border-green-200'
                    : 'bg-pink-50 border-pink-200'
                }`}>
                  <div className="flex items-start gap-4">
                    <span className="text-4xl flex-shrink-0">{giftInfo?.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="font-bold text-gray-800">{giftInfo?.name}</p>
                          <p className="text-sm text-gray-600">
                            {gift.from_email} より
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-pink-600">{gift.points} pt</p>
                          <p className="text-xs text-gray-500">
                            {new Date(gift.created_date).toLocaleDateString('ja-JP')}
                          </p>
                        </div>
                      </div>

                      {gift.message && (
                        <p className="text-sm text-gray-700 italic mb-3">
                          「{gift.message}」
                        </p>
                      )}

                      {gift.cast_response ? (
                        <div className="bg-green-50 rounded-lg p-3 mt-3 border border-green-200">
                          <p className="text-xs text-green-700 font-semibold mb-1">✓ お返事済み</p>
                          <p className="text-sm text-gray-700 italic">「{gift.cast_response}」</p>
                        </div>
                      ) : (
                        <div className="space-y-3 mt-3">
                          {!isResponding ? (
                            <Button
                              onClick={() => setRespondingGiftId(gift.id)}
                              variant="outline"
                              size="sm"
                              className="w-full flex items-center justify-center gap-2"
                            >
                              <MessageSquare className="w-4 h-4" />
                              お礼メッセージを送る
                            </Button>
                          ) : (
                            <div className="space-y-2 p-3 bg-white rounded-lg border border-pink-200">
                              <p className="text-xs font-semibold text-gray-700">テンプレートを選ぶ</p>
                              <div className="grid grid-cols-1 gap-2">
                                {Object.entries(RESPONSE_TEMPLATES).map(([key, template]) => (
                                  <button
                                    key={key}
                                    onClick={() => handleSendResponse(gift.id, key)}
                                    disabled={respondMutation.isPending}
                                    className="text-left p-2 rounded-lg border border-gray-200 hover:bg-pink-50 transition-colors text-xs text-gray-700"
                                  >
                                    {template}
                                  </button>
                                ))}
                              </div>
                              <Button
                                onClick={() => setRespondingGiftId(null)}
                                variant="outline"
                                size="sm"
                                className="w-full text-xs"
                              >
                                キャンセル
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
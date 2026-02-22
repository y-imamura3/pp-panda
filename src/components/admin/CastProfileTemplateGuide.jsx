import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const templateQuestions = [
  {
    number: '①',
    question: '一緒にいると、どんな時間になりますか？',
    description: '会った時の空気感・流れ',
    example: '最初はゆっくり話しながら、\n気づいたら安心して距離が近くなっている感じ。',
  },
  {
    number: '②',
    question: 'あなたが大切にしていることは？',
    description: '接し方・考え方・こだわり',
    example: '無理をしないこと\n相手を急かさないこと',
  },
  {
    number: '③',
    question: '自分の性格や雰囲気を一言＋補足で教えてください',
    description: '例：癒し系＋ゆっくりタイプ',
    example: '癒し系（ゆっくりタイプ）\nふんわりした雰囲気を大事にしています',
  },
  {
    number: '④',
    question: 'ニックネームのキャラ設定があれば教えてください',
    description: '例：〇〇するとこうなる',
    example: '抱きしめられると落ち着く\n優しくされると長居する\n寒いとくっつく',
  },
  {
    number: '⑤',
    question: 'はじめての方に一言お願いします',
    description: '初めての方に向けたメッセージ',
    example: '緊張しなくて大丈夫です。\nそのままで来てくれたら嬉しいです。',
  },
];

export default function CastProfileTemplateGuide() {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-6 border-2 border-pink-200"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h3 className="text-lg font-bold text-gray-800 mb-2">
          ✍️ キャスト用プロフィール質問テンプレ
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          ※上手に書こうとしなくて大丈夫です　※正解はありません　※あなたらしさが一番大切です
        </p>
        <Button
          onClick={() => {
            const fullText = templateQuestions
              .map((q) => `${q.number} ${q.question}\n${q.description}\n\n例：${q.example}`)
              .join('\n\n---\n\n');
            handleCopy(fullText);
          }}
          className="bg-pink-500 hover:bg-pink-600 text-white gap-2"
        >
          <Copy className="w-4 h-4" />
          テンプレ全体をコピー
        </Button>
      </motion.div>

      {/* Questions */}
      <div className="space-y-4">
        {templateQuestions.map((item, index) => (
          <motion.div
            key={index}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start gap-3 mb-2">
                  <span className="text-2xl font-bold text-pink-500">{item.number}</span>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">{item.question}</p>
                    <p className="text-sm text-gray-500">{item.description}</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 mt-3 border-l-4 border-pink-300">
                  <p className="text-xs text-gray-500 mb-2">記入例：</p>
                  <p className="text-sm text-gray-700 whitespace-pre-line font-medium">
                    {item.example}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => handleCopy(item.example)}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-pink-500 flex-shrink-0"
                title="例文をコピー"
              >
                {copiedId === item.example ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer Message */}
      <motion.div
        className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-sm text-gray-700 leading-relaxed">
          <span className="font-bold text-purple-700">💡 プロフィール完成時：</span>
          <br />
          数字より<span className="font-bold">体験と空気感</span>で選ばれるプロフィールになります。
          <br />
          年齢・タイプ関係なく、あなたの価値が引き出されます。
        </p>
      </motion.div>
    </div>
  );
}
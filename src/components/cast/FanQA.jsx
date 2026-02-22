import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Send, ThumbsUp, Clock, CheckCircle2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function FanQA({ castId, castName }) {
  const [questionText, setQuestionText] = useState('');
  const [userName, setUserName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = React.useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  // Fetch public Q&As
  const { data: questions = [] } = useQuery({
    queryKey: ['fan-questions', castId],
    queryFn: async () => {
      const allQuestions = await base44.entities.FanQuestion.filter({
        cast_id: castId,
        is_public: true,
        status: 'answered'
      });
      return allQuestions.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)).slice(0, 10);
    },
    enabled: !!castId,
  });

  // Submit question mutation
  const submitMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.FanQuestion.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fan-questions', castId] });
      toast.success('質問を送信しました！回答をお楽しみに♪');
      setQuestionText('');
      setUserName('');
      setIsSubmitting(false);
    },
    onError: () => {
      toast.error('質問の送信に失敗しました');
      setIsSubmitting(false);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!questionText.trim()) {
      toast.error('質問を入力してください');
      return;
    }

    if (!currentUser) {
      toast.error('質問を送信するにはログインが必要です');
      return;
    }

    setIsSubmitting(true);
    submitMutation.mutate({
      cast_id: castId,
      user_email: currentUser.email,
      user_name: userName.trim() || '匿名',
      question: questionText.trim(),
      status: 'pending',
      is_public: false,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-12"
    >
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 border border-blue-100">
        <div className="flex items-center gap-2 mb-6">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-800">ファンQ&A</h2>
        </div>
        <p className="text-gray-600 mb-6">{castName}に質問してみよう！</p>

        {/* Q&A List or Empty State */}
        <div className="space-y-4 mb-8">
          {questions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-pink-100">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-3">まだ質問はないみたい。最初のひとこと、くれたら喜びます🐼</p>
              <p className="text-xs text-gray-500 mb-6">※公開される前にスタッフが確認します</p>
              <div className="flex flex-wrap gap-2 justify-center max-w-md mx-auto mb-6">
                <button
                  onClick={() => setQuestionText('はじめてでも大丈夫？')}
                  className="px-3 py-2 text-xs bg-white border border-pink-200 rounded-full hover:bg-pink-50 transition-colors"
                >
                  はじめてでも大丈夫？
                </button>
                <button
                  onClick={() => setQuestionText('どんな雰囲気が好き？')}
                  className="px-3 py-2 text-xs bg-white border border-pink-200 rounded-full hover:bg-pink-50 transition-colors"
                >
                  どんな雰囲気が好き？
                </button>
                <button
                  onClick={() => setQuestionText('緊張しちゃう時どうしてる？')}
                  className="px-3 py-2 text-xs bg-white border border-pink-200 rounded-full hover:bg-pink-50 transition-colors"
                >
                  緊張しちゃう時どうしてる？
                </button>
              </div>
            </div>
          ) : (
            questions.map((qa) => (
              <motion.div
                key={qa.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                {/* Question */}
                <div className="mb-4 pb-4 border-b border-gray-100">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                      Q
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-gray-700">{qa.user_name || '匿名'}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(qa.created_date).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                      <p className="text-gray-800">{qa.question}</p>
                    </div>
                  </div>
                </div>

                {/* Answer */}
                {qa.answer && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                      A
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold text-pink-600">{castName}</span>
                        <CheckCircle2 className="w-4 h-4 text-pink-500" />
                        <span className="text-xs text-gray-400">
                          {new Date(qa.updated_date).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                      <p className="text-gray-800 whitespace-pre-wrap">{qa.answer}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>

        {/* プライバシーに関する注意 */}
        <details className="bg-amber-50 border-2 border-amber-200 rounded-xl overflow-hidden mb-6">
          <summary className="p-4 flex gap-3 cursor-pointer hover:bg-amber-100 transition-colors">
            <span className="text-xl flex-shrink-0">⚠️</span>
            <div className="text-sm text-amber-900 flex-1">
              <p className="font-bold">Q&Aについて（タップで詳細）</p>
            </div>
          </summary>
          <div className="px-4 pb-4 text-sm text-amber-900">
            <p className="leading-relaxed mb-2">
              質問と回答は、<span className="font-bold">すべて公開されます。</span>
            </p>
            <p className="text-xs text-amber-800 leading-relaxed">
              個人的な内容やプライベートな相談は、お問い合わせや予約時のメッセージをご利用ください。<br/>
              ※公開されることを前提とした、やさしい質問だけ投稿できます。
            </p>
          </div>
        </details>

        {/* Question Form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">質問を送る</h3>
          {currentUser ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="mb-2 block">ニックネーム（任意）</Label>
                <Input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="匿名"
                  maxLength={20}
                />
              </div>
              <div>
                <Label className="mb-2 block">質問内容</Label>
                <Textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder={`${castName}に聞いてみたいことを書いてください`}
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">{questionText.length}/500</p>
              </div>
              <Button
                type="submit"
                disabled={isSubmitting || !questionText.trim()}
                className={`w-full transition-all ${
                  questionText.trim()
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg'
                    : 'bg-gray-300 text-gray-500'
                }`}
              >
                <Send className="w-4 h-4 mr-2" />
                {isSubmitting ? '送信中...' : '質問を送る'}
              </Button>
              <p className="text-xs text-gray-500 text-center leading-relaxed">
                ※公開前にスタッフが確認します（個人情報は書かないでね）<br/>
                急ぎの相談は電話が最短です
              </p>
            </form>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">質問を送るにはログインが必要です</p>
              <Button
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="bg-gradient-to-r from-pink-400 to-pink-500"
              >
                ログイン
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
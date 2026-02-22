import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function FanQASection({ castId }) {
  const queryClient = useQueryClient();
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['fanQuestions', castId],
    queryFn: () => base44.entities.FanQuestion.filter({ cast_id: castId }, '-created_date'),
  });

  const submitAnswerMutation = useMutation({
    mutationFn: ({ questionId, answer, isPublic }) => 
      base44.entities.FanQuestion.update(questionId, { 
        answer, 
        status: 'answered',
        is_public: isPublic 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fanQuestions', castId] });
      setSelectedQuestion(null);
      setAnswerText('');
      toast.success('回答を投稿しました');
    },
  });

  const togglePublicMutation = useMutation({
    mutationFn: ({ questionId, isPublic }) => 
      base44.entities.FanQuestion.update(questionId, { is_public: isPublic }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fanQuestions', castId] });
      toast.success('公開設定を更新しました');
    },
  });

  const approvedQuestions = questions.filter(q => q.status === 'approved');
  const answeredQuestions = questions.filter(q => q.status === 'answered');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-pink-500" />
          ファンQ&A
        </h2>
        <p className="text-gray-600 mt-1">承認された質問に回答しましょう</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {approvedQuestions.length}
              </p>
              <p className="text-sm text-gray-600">回答待ち</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {answeredQuestions.length}
              </p>
              <p className="text-sm text-gray-600">回答済み</p>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 md:col-span-1">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-pink-600">
                {questions.filter(q => q.is_public).length}
              </p>
              <p className="text-sm text-gray-600">公開中</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approved Questions */}
      {approvedQuestions.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">回答待ち（承認済み）</h3>
          <div className="space-y-4">
            {approvedQuestions.map((question) => (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-blue-200 bg-blue-50/30">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <Badge className="bg-blue-100 text-blue-800 mb-2">承認済み・回答待ち</Badge>
                        <CardTitle className="text-lg mb-2">{question.question}</CardTitle>
                        <p className="text-sm text-gray-500">
                          質問者: {question.user_name || 'ファン'} • 
                          {new Date(question.created_date).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedQuestion(question);
                        setAnswerText('');
                      }}
                      className="bg-pink-500 hover:bg-pink-600 gap-2"
                    >
                      <Send className="w-4 h-4" />
                      回答する
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Answered Questions */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">回答済み</h3>
        {answeredQuestions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">回答済みの質問はまだありません</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {answeredQuestions.map((question) => (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className="bg-green-100 text-green-800">回答済み</Badge>
                          {question.is_public ? (
                            <Badge className="bg-blue-100 text-blue-800 gap-1">
                              <Eye className="w-3 h-3" />
                              公開中
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800 gap-1">
                              <EyeOff className="w-3 h-3" />
                              非公開
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg mb-2">{question.question}</CardTitle>
                        <p className="text-sm text-gray-500 mb-3">
                          質問者: {question.user_name || 'ファン'} • 
                          {new Date(question.created_date).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-pink-50 rounded-lg p-4 mb-4">
                      <p className="text-sm font-semibold text-pink-700 mb-1">あなたの回答:</p>
                      <p className="text-gray-700">{question.answer}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedQuestion(question);
                          setAnswerText(question.answer);
                        }}
                      >
                        回答を編集
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => togglePublicMutation.mutate({
                          questionId: question.id,
                          isPublic: !question.is_public,
                        })}
                        className="gap-2"
                      >
                        {question.is_public ? (
                          <>
                            <EyeOff className="w-4 h-4" />
                            非公開にする
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4" />
                            公開する
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Answer Modal */}
      {selectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-xl font-bold mb-4">質問に回答</h3>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-600 mb-1">質問:</p>
              <p className="font-medium">{selectedQuestion.question}</p>
            </div>

            <Textarea
              placeholder="温かく、心を込めて回答しましょう..."
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              rows={6}
              className="mb-4"
            />

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedQuestion(null);
                  setAnswerText('');
                }}
              >
                キャンセル
              </Button>
              <Button
                onClick={() => submitAnswerMutation.mutate({
                  questionId: selectedQuestion.id,
                  answer: answerText,
                  isPublic: true,
                })}
                disabled={!answerText.trim()}
                className="bg-pink-500 hover:bg-pink-600"
              >
                <Send className="w-4 h-4 mr-2" />
                回答を投稿
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
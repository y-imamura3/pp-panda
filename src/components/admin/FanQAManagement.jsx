import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { MessageSquare, Check, X, Send, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function FanQAManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['fanQuestions'],
    queryFn: () => base44.entities.FanQuestion.list('-created_date'),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ questionId, status }) => 
      base44.entities.FanQuestion.update(questionId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fanQuestions'] });
      toast.success('ステータスを更新しました');
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: ({ questionId, answer }) => 
      base44.entities.FanQuestion.update(questionId, { 
        answer, 
        status: 'answered',
        is_public: true 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fanQuestions'] });
      setSelectedQuestion(null);
      setAnswerText('');
      toast.success('回答を投稿しました');
    },
  });

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = !searchQuery || 
      q.question?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.user_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getCastName = (castId) => {
    const cast = casts.find(c => c.id === castId);
    return cast?.name || '不明';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: '承認待ち', className: 'bg-yellow-100 text-yellow-800' },
      approved: { label: '承認済み', className: 'bg-blue-100 text-blue-800' },
      answered: { label: '回答済み', className: 'bg-green-100 text-green-800' },
      rejected: { label: '非承認', className: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-7 h-7 text-pink-500" />
            ファンQ&A管理
          </h2>
          <p className="text-gray-600 mt-1">質問の承認・回答を管理</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="質問内容やユーザー名で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
            size="sm"
          >
            全て
          </Button>
          <Button
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('pending')}
            size="sm"
          >
            承認待ち
          </Button>
          <Button
            variant={statusFilter === 'approved' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('approved')}
            size="sm"
          >
            承認済み
          </Button>
          <Button
            variant={statusFilter === 'answered' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('answered')}
            size="sm"
          >
            回答済み
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {questions.filter(q => q.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-600">承認待ち</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {questions.filter(q => q.status === 'approved').length}
              </p>
              <p className="text-sm text-gray-600">承認済み</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {questions.filter(q => q.status === 'answered').length}
              </p>
              <p className="text-sm text-gray-600">回答済み</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">
                {questions.length}
              </p>
              <p className="text-sm text-gray-600">総質問数</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Questions List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">質問がありません</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((question) => (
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
                        {getStatusBadge(question.status)}
                        <span className="text-sm text-gray-500">
                          {getCastName(question.cast_id)} 宛
                        </span>
                      </div>
                      <CardTitle className="text-lg">{question.question}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        質問者: {question.user_name || question.user_email} • 
                        {new Date(question.created_date).toLocaleDateString('ja-JP')}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {question.answer && (
                    <div className="bg-pink-50 rounded-lg p-4 mb-4">
                      <p className="text-sm font-semibold text-pink-700 mb-1">回答:</p>
                      <p className="text-gray-700">{question.answer}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {question.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ 
                            questionId: question.id, 
                            status: 'approved' 
                          })}
                          className="gap-2 bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          <Check className="w-4 h-4" />
                          承認する
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatusMutation.mutate({ 
                            questionId: question.id, 
                            status: 'rejected' 
                          })}
                          className="gap-2 text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                          非承認
                        </Button>
                      </>
                    )}
                    {(question.status === 'approved' || question.status === 'answered') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedQuestion(question);
                          setAnswerText(question.answer || '');
                        }}
                        className="gap-2"
                      >
                        <Send className="w-4 h-4" />
                        {question.status === 'answered' ? '回答を編集' : '回答する'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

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
              placeholder="回答を入力してください..."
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
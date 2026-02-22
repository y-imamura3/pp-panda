import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Wand2, Loader2, Heart, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function AIDiaryGenerator({ cast }) {
  const queryClient = useQueryClient();
  const [diary, setDiary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateDiary = async () => {
    setIsGenerating(true);
    try {
      const prompt = `
あなたは${cast.name}（${cast.nickname || 'パンダ'}）として、ファンに向けた日記を書いています。

【キャスト情報】
名前: ${cast.name}
性格: ${cast.personality || ''}
趣味: ${cast.hobby || ''}
好きな時間: ${cast.favorite_time || ''}
好きな食べ物: ${cast.favorite_food || ''}
好きな季節: ${cast.favorite_season || ''}
好きなこと: ${cast.favorite_activity || ''}
落ち着く瞬間: ${cast.calming_moment || ''}
今日の気分: ${cast.mood_message || ''}

【要件】
- 一人称で、${cast.name}の視点から書く
- 日常の出来事や感じたことを自然に綴る
- ファンとのつながりを感じさせる内容
- 140〜300文字程度
- 温かみがあり、親しみやすいトーン
- 「ぽっちゃりパンダ」の世界観（癒し、優しさ、ありのまま）を大切に

今日の日記を書いてください。具体的なエピソードを入れて、読んだ人が「会いに行きたい」と思えるような内容にしてください。
`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: '日記のタイトル（10文字以内）' },
            content: { type: 'string', description: '日記本文' },
            category: { 
              type: 'string', 
              enum: ['today', 'warm', 'favorite', 'beginner'],
              description: 'カテゴリ（today=きょうのパンダ, warm=ほっとする話, favorite=好きなもの, beginner=はじめての方へ）'
            },
            mood: { type: 'string', description: '今日の気分（絵文字）' },
          },
        },
      });

      setDiary(response);
      toast.success('日記を生成しました！');
    } catch (error) {
      toast.error('日記生成に失敗しました');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const saveDiaryMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Diary.create({
        cast_id: cast.id,
        title: diary.title,
        content: diary.content,
        category: diary.category,
        is_published: true,
      });
    },
    onSuccess: () => {
      toast.success('日記を保存しました！');
      queryClient.invalidateQueries({ queryKey: ['diaries'] });
      setDiary(null);
    },
    onError: (error) => {
      toast.error('保存に失敗しました');
      console.error(error);
    },
  });

  const categoryLabels = {
    today: 'きょうのパンダ',
    warm: 'ほっとする話',
    favorite: '好きなもの',
    beginner: 'はじめての方へ',
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-pink-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-pink-200 rounded-xl flex items-center justify-center">
          <BookOpen className="w-6 h-6 text-pink-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">AI日記生成</h3>
          <p className="text-sm text-gray-600">一日の様子をAIが自動で日記に</p>
        </div>
      </div>

      {!diary ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">📔</div>
          <p className="text-gray-600 mb-6">
            {cast.name}さんの日常を綴った<br />
            ファン向けの日記を自動生成します
          </p>
          <Button
            onClick={generateDiary}
            disabled={isGenerating}
            className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-8 py-6 text-lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5 mr-2" />
                日記を生成
              </>
            )}
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border-2 border-pink-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-3xl">{diary.mood}</span>
              <span className="text-xs bg-pink-200 text-pink-800 px-3 py-1 rounded-full font-semibold">
                {categoryLabels[diary.category]}
              </span>
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-3">{diary.title}</h4>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {diary.content}
            </p>
            <div className="mt-4 pt-4 border-t border-pink-200">
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                {cast.name}より
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => setDiary(null)}
              variant="outline"
            >
              新しく生成
            </Button>
            <Button
              onClick={() => saveDiaryMutation.mutate()}
              disabled={saveDiaryMutation.isLoading}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
            >
              {saveDiaryMutation.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  日記を保存
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            ※保存すると、ファンページで公開されます
          </p>
        </motion.div>
      )}
    </div>
  );
}
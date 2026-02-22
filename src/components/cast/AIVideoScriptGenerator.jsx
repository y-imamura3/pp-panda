import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Video, Wand2, Loader2, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function AIVideoScriptGenerator({ cast }) {
  const [script, setScript] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateScript = async () => {
    setIsGenerating(true);
    try {
      const prompt = `
あなたはプロの動画スクリプトライターです。以下のキャストの情報をもとに、魅力的な「キャスト紹介動画」のスクリプトを作成してください。

【キャスト情報】
名前: ${cast.name}
ニックネーム: ${cast.nickname || 'なし'}
年齢: ${cast.age || '非公開'}歳
性格: ${cast.personality || ''}
趣味: ${cast.hobby || ''}
メッセージ: ${cast.message || ''}
一緒に過ごす時間の特徴: ${cast.time_together || ''}
こだわり: ${cast.cast_commitment || ''}
初めての方へ: ${cast.first_time_message || ''}

【要件】
- 30〜45秒程度で読める長さ
- キャストの魅力を自然に伝える
- 親しみやすく、温かみのあるトーン
- 視聴者が「会いたい」と思えるような構成
- 「ぽっちゃりパンダ」のコンセプト（癒し、優しさ、受け入れる）に沿った内容

以下の形式でスクリプトを作成してください：
1. オープニング（5秒）
2. 自己紹介（10〜15秒）
3. 魅力ポイント（15〜20秒）
4. クロージング（5〜10秒）
`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            opening: { type: 'string', description: 'オープニング部分' },
            introduction: { type: 'string', description: '自己紹介部分' },
            appeal_points: { type: 'string', description: '魅力ポイント部分' },
            closing: { type: 'string', description: 'クロージング部分' },
            full_script: { type: 'string', description: '完全なスクリプト（全体）' },
            estimated_duration: { type: 'string', description: '推定読み上げ時間' },
          },
        },
      });

      setScript(response);
      toast.success('スクリプトを生成しました！');
    } catch (error) {
      toast.error('スクリプト生成に失敗しました');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(script.full_script);
    toast.success('クリップボードにコピーしました');
  };

  const downloadScript = () => {
    const blob = new Blob([script.full_script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cast.name}_video_script.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('ダウンロードしました');
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-purple-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center">
          <Video className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">AI動画スクリプト生成</h3>
          <p className="text-sm text-gray-600">キャスト紹介動画のスクリプトをAIが作成</p>
        </div>
      </div>

      {!script ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-gray-600 mb-6">
            {cast.name}さんの魅力を伝える<br />
            プロフェッショナルな動画スクリプトを自動生成します
          </p>
          <Button
            onClick={generateScript}
            disabled={isGenerating}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-8 py-6 text-lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5 mr-2" />
                スクリプトを生成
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
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-purple-600 font-semibold">
              📹 推定時間: {script.estimated_duration}
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                <Copy className="w-4 h-4 mr-1" />
                コピー
              </Button>
              <Button variant="outline" size="sm" onClick={downloadScript}>
                <Download className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-purple-50 rounded-xl p-4">
              <h4 className="font-bold text-purple-800 mb-2">🎬 オープニング</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{script.opening}</p>
            </div>

            <div className="bg-pink-50 rounded-xl p-4">
              <h4 className="font-bold text-pink-800 mb-2">👋 自己紹介</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{script.introduction}</p>
            </div>

            <div className="bg-amber-50 rounded-xl p-4">
              <h4 className="font-bold text-amber-800 mb-2">✨ 魅力ポイント</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{script.appeal_points}</p>
            </div>

            <div className="bg-green-50 rounded-xl p-4">
              <h4 className="font-bold text-green-800 mb-2">🎯 クロージング</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{script.closing}</p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h4 className="font-bold text-gray-800 mb-2">📄 完全版スクリプト</h4>
            <div className="bg-gray-50 rounded-xl p-4 max-h-64 overflow-y-auto">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {script.full_script}
              </p>
            </div>
          </div>

          <Button
            onClick={() => setScript(null)}
            variant="outline"
            className="w-full"
          >
            新しいスクリプトを生成
          </Button>
        </motion.div>
      )}
    </div>
  );
}
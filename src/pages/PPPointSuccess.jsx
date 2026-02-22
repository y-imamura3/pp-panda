import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function PPPointSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const completeCharge = async () => {
      try {
        const sessionId = searchParams.get('session_id');
        if (!sessionId) {
          setError('セッションIDが見つかりません');
          setIsLoading(false);
          return;
        }

        // Call backend to complete the charge
        const response = await base44.functions.invoke('completePPPointCharge', {
          session_id: sessionId,
        });

        if (response.data?.success) {
          // Trigger confetti
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
          setIsLoading(false);
        } else {
          setError('チャージの完了に失敗しました');
          setIsLoading(false);
        }
      } catch (err) {
        setError(err.message || 'エラーが発生しました');
        setIsLoading(false);
      }
    };

    completeCharge();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="animate-spin h-16 w-16 border-4 border-pink-200 border-t-pink-500 rounded-full mx-auto" />
            <p className="text-gray-600">チャージを完了中...</p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <div className="text-6xl">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-800">チャージに失敗しました</h1>
            <p className="text-gray-600">{error}</p>
            <Button
              onClick={() => navigate('/UserProfile')}
              className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white"
            >
              マイページに戻る
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
            <h1 className="text-3xl font-bold text-gray-800">チャージ完了！</h1>
            <div className="bg-white rounded-lg p-6 border-2 border-pink-200">
              <p className="text-sm text-gray-600 mb-2">PPポイントが追加されました</p>
              <p className="text-3xl font-bold text-pink-600">✨</p>
            </div>
            <p className="text-gray-600">
              パンダへの応援ギフトを送る準備が整いました
            </p>
            <Button
              onClick={() => navigate('/UserProfile')}
              className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white"
            >
              パンダ手帳を見る
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function PPPointCancel() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-4">
          <AlertCircle className="w-20 h-20 text-amber-500 mx-auto" />
          <h1 className="text-3xl font-bold text-gray-800">チャージがキャンセルされました</h1>
          <p className="text-gray-600">
            PPポイントのチャージが完了しませんでした。別の方法でお試しください。
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => navigate('/UserProfile')}
            className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white"
          >
            パンダ手帳に戻る
          </Button>
          <Button
            onClick={() => navigate('/Home')}
            variant="outline"
            className="w-full"
          >
            ホームに戻る
          </Button>
        </div>
      </div>
    </div>
  );
}
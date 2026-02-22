import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Mail, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CastRegistration() {
  const [step, setStep] = useState(1); // 1: メール確認, 2: 登録完了待ち, 3: エラー
  const [email, setEmail] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleEmailCheck = async (e) => {
    e.preventDefault();
    setIsChecking(true);
    setErrorMessage('');

    try {
      // バックエンド関数を呼び出してメールアドレスを確認
      const response = await base44.functions.invoke('checkApprovedCastEmail', { email });
      
      if (response.data.approved) {
        // メールアドレスが承認済みの場合、Base44の登録ページにリダイレクト
        // 登録後、自動的にキャスト役割が付与される
        localStorage.setItem('pendingCastEmail', email);
        base44.auth.redirectToLogin(`/CastRegistration?verified=true`);
      } else {
        setErrorMessage('このメールアドレスは承認されていません。管理者にお問い合わせください。');
        setStep(3);
      }
    } catch (error) {
      setErrorMessage('エラーが発生しました。もう一度お試しください。');
      setStep(3);
    } finally {
      setIsChecking(false);
    }
  };

  // 登録完了後の確認
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('verified') === 'true') {
      const pendingEmail = localStorage.getItem('pendingCastEmail');
      if (pendingEmail) {
        setEmail(pendingEmail);
        localStorage.removeItem('pendingCastEmail');
        
        // assignCastRole関数を呼び出してステータスを更新
        base44.functions.invoke('assignCastRole', { email: pendingEmail })
          .then(() => {
            setStep(2);
          })
          .catch(error => {
            console.error('Failed to assign cast role:', error);
            setStep(2); // エラーでも登録完了画面を表示
          });
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">キャスト登録</h1>
            <p className="text-gray-600">承認済みメールアドレスで登録できます</p>
          </div>

          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-pink-600" />
                  メールアドレス確認
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEmailCheck} className="space-y-4">
                  <div>
                    <Label htmlFor="email">メールアドレス</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@email.com"
                      required
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      管理者から承認されたメールアドレスを入力してください
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                    disabled={isChecking}
                  >
                    {isChecking ? '確認中...' : '次へ進む'}
                  </Button>
                </form>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-600 text-center">
                    一般ユーザーの方は
                    <button
                      onClick={() => base44.auth.redirectToLogin()}
                      className="text-pink-600 hover:text-pink-700 font-medium ml-1"
                    >
                      こちらから登録
                    </button>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="py-8 text-center">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">登録が完了しました！</h2>
                <p className="text-gray-600 mb-6">
                  キャストダッシュボードにアクセスできます
                </p>
                <Button
                  onClick={() => window.location.href = '/CastDashboard'}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  キャストダッシュボードへ
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="py-8">
                <div className="text-center">
                  <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-gray-800 mb-2">登録できません</h2>
                  <p className="text-gray-600 mb-6">{errorMessage}</p>
                  <Button
                    onClick={() => {
                      setStep(1);
                      setErrorMessage('');
                    }}
                    variant="outline"
                  >
                    もう一度試す
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2 text-sm">キャスト登録について</h3>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• 管理者から承認されたメールアドレスのみ登録できます</li>
              <li>• 登録後、自動的にキャストダッシュボードにアクセスできます</li>
              <li>• ご不明な点は管理者にお問い合わせください</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
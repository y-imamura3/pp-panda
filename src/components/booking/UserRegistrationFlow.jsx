import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Shield, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';

const STEPS = {
  LOGIN: 'login',
  PROFILE: 'profile',
  SMS_VERIFY: 'sms_verify',
  COMPLETE: 'complete',
};

export default function UserRegistrationFlow({ onComplete }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentStep, setCurrentStep] = useState(STEPS.LOGIN);

  // 初回マウント時にログイン状態をチェック
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        // ログイン済みの場合はプロフィール入力に進む
        setCurrentStep(STEPS.PROFILE);
        if (user.full_name) {
          setFullName(user.full_name);
        }
        if (user.phone) {
          setPhone(user.phone);
        }
      } catch (error) {
        // 未ログインの場合はログイン画面
        setCurrentStep(STEPS.LOGIN);
      }
    };
    
    checkAuth();
  }, []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // プロフィール情報
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  // SMS認証
  const [verificationCode, setVerificationCode] = useState('');
  const [debugCode, setDebugCode] = useState(null); // 開発用

  const handleLogin = () => {
    base44.auth.redirectToLogin(window.location.pathname);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // ユーザー情報を更新（電話番号の重複チェックはバックエンドで行う）
      await base44.auth.updateMe({ full_name: fullName, phone: phone });

      // SMS送信
      const response = await base44.functions.invoke('sendSMSVerification', { phone });
      
      if (response.data.debug_code) {
        setDebugCode(response.data.debug_code);
      }

      setCurrentStep(STEPS.SMS_VERIFY);
    } catch (err) {
      setError(err.message || 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await base44.functions.invoke('verifySMSCode', { code: verificationCode });
      
      if (response.data.success) {
        // 登録ボーナスポイントを付与
        try {
          const settings = await base44.entities.AppSettings.filter({ setting_key: 'registration_bonus_points' });
          const bonusPoints = settings.length > 0 ? parseInt(settings[0].setting_value) : 100;
          
          if (bonusPoints > 0) {
            const user = await base44.auth.me();
            
            // PPPointレコードを取得または作成
            const ppPoints = await base44.entities.PPPoint.filter({ user_email: user.email });
            if (ppPoints.length > 0) {
              await base44.entities.PPPoint.update(ppPoints[0].id, {
                balance: (ppPoints[0].balance || 0) + bonusPoints,
                total_charged: (ppPoints[0].total_charged || 0) + bonusPoints,
              });
            } else {
              await base44.entities.PPPoint.create({
                user_email: user.email,
                balance: bonusPoints,
                total_charged: bonusPoints,
                total_gifted: 0,
              });
            }
            
            // トランザクション記録
            await base44.entities.PPPointTransaction.create({
              user_email: user.email,
              transaction_type: 'bonus',
              amount: bonusPoints,
              balance_after: ppPoints.length > 0 ? (ppPoints[0].balance || 0) + bonusPoints : bonusPoints,
              description: `新規登録ボーナス: ${bonusPoints}PP付与`,
            });
          }
        } catch (pointError) {
          console.error('ポイント付与エラー:', pointError);
          // ポイント付与失敗してもユーザー登録は成功とする
        }
        
        setCurrentStep(STEPS.COMPLETE);
        setTimeout(() => {
          onComplete();
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendSMS = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await base44.functions.invoke('sendSMSVerification', { phone });
      
      if (response.data.debug_code) {
        setDebugCode(response.data.debug_code);
      }

      alert('認証コードを再送信しました');
    } catch (err) {
      setError(err.message || 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <AnimatePresence mode="wait">
          {/* ログイン */}
          {currentStep === STEPS.LOGIN && (
            <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="shadow-xl border-pink-100">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">WEB予約へようこそ</CardTitle>
                  <CardDescription>予約にはユーザー登録が必要です</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleLogin}
                    className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white text-lg py-6"
                  >
                    メールアドレスでログイン / 新規登録
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    ログイン後、お名前と電話番号の登録が必要です
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* プロフィール入力 */}
          {currentStep === STEPS.PROFILE && (
            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="shadow-xl border-pink-100">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">プロフィール設定</CardTitle>
                  <CardDescription>お名前と電話番号を入力してください</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                      </div>
                    )}
                    <div>
                      <Label>お名前 *</Label>
                      <Input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="山田 太郎"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>携帯電話番号 *</Label>
                      <Input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="090-1234-5678"
                        className="mt-1"
                      />
                      <p className="text-xs text-gray-500 mt-1">SMS認証に使用します</p>
                    </div>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-6"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" />送信中...</>
                      ) : (
                        <>次へ <ArrowRight className="w-5 h-5 ml-2" /></>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* SMS認証 */}
          {currentStep === STEPS.SMS_VERIFY && (
            <motion.div key="sms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card className="shadow-xl border-pink-100">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">SMS認証</CardTitle>
                  <CardDescription>
                    {phone} に送信された4桁の認証コードを入力してください
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleVerifyCode} className="space-y-4">
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                      </div>
                    )}
                    {debugCode && (
                      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
                        <strong>開発用:</strong> 認証コード = {debugCode}
                      </div>
                    )}
                    <div>
                      <Label>認証コード（4桁） *</Label>
                      <Input
                        required
                        type="text"
                        maxLength={4}
                        pattern="[0-9]{4}"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="1234"
                        className="mt-1 text-center text-2xl tracking-widest"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={isLoading || verificationCode.length !== 4}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-6"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" />認証中...</>
                      ) : (
                        <>認証する <ArrowRight className="w-5 h-5 ml-2" /></>
                      )}
                    </Button>
                    <Button
                      type="button"
                      onClick={handleResendSMS}
                      variant="ghost"
                      disabled={isLoading}
                      className="w-full text-gray-600"
                    >
                      認証コードを再送信
                    </Button>
                    <p className="text-xs text-gray-500 text-center">
                      認証コードは10分間有効です
                    </p>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* 完了 */}
          {currentStep === STEPS.COMPLETE && (
            <motion.div key="complete" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <Card className="shadow-xl border-green-200 bg-gradient-to-br from-green-50 to-white">
                <CardContent className="py-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                    className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
                  >
                    <CheckCircle className="w-12 h-12 text-white" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">登録完了！</h2>
                  <p className="text-gray-600 mb-6">予約画面に進みます...</p>
                  <div className="flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
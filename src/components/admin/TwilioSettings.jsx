import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { MessageSquare, AlertCircle, CheckCircle, Copy, ExternalLink } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';

export default function TwilioSettings() {
  const [testPhone, setTestPhone] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [twilioConfig, setTwilioConfig] = useState({
    accountSid: '',
    authToken: '',
    phoneNumber: '',
  });

  const testSmsMutation = useMutation({
    mutationFn: async (phone) => {
      const response = await base44.functions.invoke('sendSMSVerification', { phone });
      return response.data;
    },
    onSuccess: (data) => {
      setTestResult({ success: true, message: 'テストSMSを送信しました', data });
    },
    onError: (error) => {
      setTestResult({ success: false, message: error.message || 'SMS送信に失敗しました' });
    },
  });

  const handleTestSms = (e) => {
    e.preventDefault();
    if (!testPhone) {
      alert('テスト用の電話番号を入力してください');
      return;
    }
    testSmsMutation.mutate(testPhone);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('クリップボードにコピーしました');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Twilio SMS設定</CardTitle>
              <CardDescription>SMS認証機能のためのTwilio設定を管理します</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 設定方法の案内 */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            Twilio設定方法
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-gray-800">1. Twilioアカウントを作成</h4>
            <a
              href="https://www.twilio.com/console"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
            >
              Twilioコンソールを開く <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="bg-white rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-gray-800">2. 必要な情報を取得</h4>
            <ul className="text-sm text-gray-700 space-y-2 ml-4 list-disc">
              <li><strong>Account SID</strong>: ダッシュボードのトップに表示されています</li>
              <li><strong>Auth Token</strong>: Account SIDの下に表示されています（要表示クリック）</li>
              <li><strong>電話番号</strong>: Phone Numbers → Manage → Active numbers から取得</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-gray-800">3. Base44ダッシュボードで設定</h4>
            <p className="text-sm text-gray-700">
              Base44のダッシュボード → Settings → Environment Variables で以下を設定:
            </p>
            <div className="space-y-2 mt-2">
              <div className="flex items-center gap-2 bg-gray-100 p-2 rounded font-mono text-sm">
                <code className="flex-1">TWILIO_ACCOUNT_SID</code>
                <button
                  onClick={() => copyToClipboard('TWILIO_ACCOUNT_SID')}
                  className="text-gray-600 hover:text-gray-800"
                  title="コピー"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 p-2 rounded font-mono text-sm">
                <code className="flex-1">TWILIO_AUTH_TOKEN</code>
                <button
                  onClick={() => copyToClipboard('TWILIO_AUTH_TOKEN')}
                  className="text-gray-600 hover:text-gray-800"
                  title="コピー"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 p-2 rounded font-mono text-sm">
                <code className="flex-1">TWILIO_PHONE_NUMBER</code>
                <button
                  onClick={() => copyToClipboard('TWILIO_PHONE_NUMBER')}
                  className="text-gray-600 hover:text-gray-800"
                  title="コピー"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SMS送信テスト */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">SMS送信テスト</CardTitle>
          <CardDescription>設定が正しく動作しているか確認します</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleTestSms} className="space-y-4">
            <div>
              <Label>テスト送信先の電話番号</Label>
              <Input
                type="tel"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="090-1234-5678"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                ※ 実際にSMSが送信されます。Twilioの料金が発生します。
              </p>
            </div>

            {testResult && (
              <div
                className={`p-4 rounded-lg flex items-start gap-3 ${
                  testResult.success
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`text-sm font-medium ${testResult.success ? 'text-green-900' : 'text-red-900'}`}>
                    {testResult.message}
                  </p>
                  {testResult.data?.debug_code && (
                    <p className="text-xs text-green-700 mt-2">
                      開発用コード: <strong>{testResult.data.debug_code}</strong>
                    </p>
                  )}
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={testSmsMutation.isPending || !testPhone}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              {testSmsMutation.isPending ? 'テスト送信中...' : 'テストSMSを送信'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 注意事項 */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm text-yellow-800">
              <p className="font-semibold">注意事項</p>
              <ul className="space-y-1 ml-4 list-disc">
                <li>Twilioのトライアルアカウントでは、認証済みの電話番号にのみSMSを送信できます</li>
                <li>本番利用には有料アカウントへのアップグレードが必要です</li>
                <li>日本の携帯電話番号への送信には、Twilioで日本の電話番号を取得する必要があります</li>
                <li>SMS送信1通あたり約10円の料金が発生します</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
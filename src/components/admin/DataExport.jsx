import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Download, Calendar, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

export default function DataExport() {
  const [selectedEntity, setSelectedEntity] = useState('User');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const entityOptions = [
    { value: 'User', label: 'ユーザー', icon: '👤' },
    { value: 'Cast', label: 'キャスト', icon: '🎭' },
    { value: 'Booking', label: '予約', icon: '📅' },
    { value: 'Review', label: 'レビュー', icon: '⭐' },
    { value: 'Payment', label: '支払い', icon: '💳' },
    { value: 'Gift', label: 'ギフト', icon: '🎁' },
    { value: 'Notification', label: '通知', icon: '🔔' },
    { value: 'PricePlan', label: '価格プラン', icon: '💰' },
    { value: 'Event', label: 'イベント', icon: '🎉' },
    { value: 'Diary', label: '日記', icon: '📔' },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Fetch data based on selected entity and date range
      // For User entity, need to check admin permission first
      const currentUser = await base44.auth.me();
      if (selectedEntity === 'User' && currentUser?.role !== 'admin') {
        alert('ユーザーデータのエクスポートには管理者権限が必要です');
        setIsExporting(false);
        return;
      }
      
      let data = await base44.entities[selectedEntity].list('-created_date');

      // Filter by date range if specified
      if (startDate || endDate) {
        data = data.filter(item => {
          if (!item.created_date) return false;
          
          const createdDate = new Date(item.created_date);
          if (isNaN(createdDate.getTime())) return false;
          
          if (startDate) {
            const start = new Date(startDate + 'T00:00:00');
            if (createdDate < start) return false;
          }
          
          if (endDate) {
            const end = new Date(endDate + 'T23:59:59.999');
            if (createdDate > end) return false;
          }
          
          return true;
        });
      }

      // Convert to CSV
      if (data.length === 0) {
        alert('指定された期間のデータがありません');
        return;
      }

      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Handle special cases
            if (value === null || value === undefined) return '';
            if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
            if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          }).join(',')
        )
      ].join('\n');

      // Add BOM for Excel UTF-8 support
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const dateRange = startDate && endDate 
        ? `_${startDate}_${endDate}`
        : startDate 
        ? `_${startDate}以降`
        : endDate 
        ? `_${endDate}まで`
        : '';
      
      link.download = `${selectedEntity}${dateRange}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert(`${data.length}件のデータをエクスポートしました`);
    } catch (error) {
      console.error('Export error:', error);
      
      // カスタムエラーメッセージ（日本語化）
      let errorMessage = 'エクスポートに失敗しました';
      
      if (error.message?.includes('Permission denied')) {
        errorMessage = 'アクセス権限がありません。管理者にお問い合わせください。';
      } else if (error.message?.includes('Network')) {
        errorMessage = 'ネットワークエラーが発生しました。接続を確認してください。';
      } else if (error.message) {
        errorMessage = `エラー: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 font-bold text-2xl mb-2">データエクスポート</h2>
        <p className="text-gray-600">登録データをCSV形式でダウンロードできます</p>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          {/* Entity Selection */}
          <div>
            <Label className="mb-3 block font-semibold text-base">エクスポートするデータ</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {entityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedEntity(option.value)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedEntity === option.value
                      ? 'border-pink-500 bg-pink-50 shadow-md'
                      : 'border-gray-200 hover:border-pink-300 hover:bg-pink-50/50'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.icon}</div>
                  <div className={`text-sm font-medium ${
                    selectedEntity === option.value ? 'text-pink-700' : 'text-gray-700'
                  }`}>
                    {option.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Date Range Filter */}
          <div className="border-t pt-6">
            <Label className="mb-3 block font-semibold text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-pink-500" />
              登録日時フィルター（任意）
            </Label>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="mb-2 block text-sm text-gray-600">開始日</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Label className="mb-2 block text-sm text-gray-600">終了日</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              ※ 日付を指定しない場合は全データがエクスポートされます
            </p>
          </div>

          {/* Export Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">エクスポート内容</p>
                <p>
                  データタイプ: <strong>{entityOptions.find(o => o.value === selectedEntity)?.label}</strong>
                </p>
                {startDate && (
                  <p>開始日: <strong>{new Date(startDate).toLocaleDateString('ja-JP')}</strong></p>
                )}
                {endDate && (
                  <p>終了日: <strong>{new Date(endDate).toLocaleDateString('ja-JP')}</strong></p>
                )}
                {!startDate && !endDate && (
                  <p className="text-blue-600">全期間のデータ</p>
                )}
              </div>
            </div>
          </div>

          {/* Export Button */}
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white py-6 text-lg font-bold shadow-lg"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                エクスポート中...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                CSVファイルをダウンロード
              </>
            )}
          </Button>

          {/* Info Notes */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <p className="text-xs font-medium text-gray-700">📋 注意事項</p>
            <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
              <li>CSVファイルはUTF-8形式で保存されます（Excelで正しく開けます）</li>
              <li>データは登録日時（created_date）の新しい順で出力されます</li>
              <li>オブジェクト型のデータはJSON文字列として出力されます</li>
              <li>大量のデータをエクスポートする場合は時間がかかることがあります</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
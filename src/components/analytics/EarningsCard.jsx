import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign } from 'lucide-react';

export default function EarningsCard({ payments }) {
  const earnings = useMemo(() => {
    const succeeded = payments.filter(p => p.status === 'succeeded');
    const total = succeeded.reduce((sum, p) => sum + (p.amount || 0), 0);
    const refunded = payments.filter(p => p.refund_status === 'full').reduce((sum, p) => sum + (p.refund_amount || 0), 0);

    return {
      total,
      refunded,
      net: total - refunded,
      count: succeeded.length,
    };
  }, [payments]);

  const monthlyEarnings = useMemo(() => {
    const months = {};
    payments
      .filter(p => p.status === 'succeeded')
      .forEach(p => {
        const date = new Date(p.paid_at || p.created_date);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months[key] = (months[key] || 0) + (p.amount || 0);
      });

    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, amount]) => ({
        month: month.split('-')[1] + '月',
        earnings: Math.round(amount),
      }));
  }, [payments]);

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-xl">
      <div className="flex items-center gap-3 mb-8">
        <DollarSign className="w-6 h-6 text-green-400" />
        <h3 className="text-xl font-bold text-white">売上・収益</h3>
      </div>

      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-gray-400 text-xs mb-1">確定売上</p>
            <p className="text-2xl font-bold text-green-400">¥{earnings.total.toLocaleString()}</p>
          </div>
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-gray-400 text-xs mb-1">払い戻し</p>
            <p className="text-2xl font-bold text-red-400">-¥{earnings.refunded.toLocaleString()}</p>
          </div>
          <div className="bg-black/30 rounded-lg p-4 col-span-2">
            <p className="text-gray-400 text-xs mb-1">実収益</p>
            <p className="text-3xl font-bold text-white">¥{earnings.net.toLocaleString()}</p>
          </div>
        </div>

        {/* Monthly Trend */}
        {monthlyEarnings.length > 0 && (
          <div>
            <p className="text-gray-400 text-sm mb-4">月別売上</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyEarnings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value) => `¥${value.toLocaleString()}`}
                />
                <Line
                  type="monotone"
                  dataKey="earnings"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Stats */}
        <div className="pt-4 border-t border-gray-700">
          <div className="flex justify-between">
            <span className="text-gray-400">完了取引数</span>
            <span className="text-white font-bold">{earnings.count}件</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-gray-400">平均取引額</span>
            <span className="text-white font-bold">
              ¥{earnings.count > 0 ? Math.round(earnings.total / earnings.count).toLocaleString() : 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
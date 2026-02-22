import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp } from 'lucide-react';

export default function BookingHistoryChart({ bookings }) {
  const chartData = useMemo(() => {
    const statusCounts = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };

    bookings.forEach(b => {
      statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
    });

    return [
      { name: '待機中', value: statusCounts.pending, fill: '#fbbf24' },
      { name: '確認済み', value: statusCounts.confirmed, fill: '#60a5fa' },
      { name: '完了', value: statusCounts.completed, fill: '#34d399' },
      { name: 'キャンセル', value: statusCounts.cancelled, fill: '#f87171' },
    ].filter(d => d.value > 0);
  }, [bookings]);

  const monthlyData = useMemo(() => {
    const months = {};
    bookings.forEach(b => {
      const date = new Date(b.created_date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months[key] = (months[key] || 0) + 1;
    });

    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, count]) => ({
        month: month.split('-')[1] + '月',
        bookings: count,
      }));
  }, [bookings]);

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-xl">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="w-6 h-6 text-blue-400" />
        <h3 className="text-xl font-bold text-white">予約履歴</h3>
      </div>

      <div className="space-y-8">
        {/* Monthly Trend */}
        {monthlyData.length > 0 && (
          <div>
            <p className="text-gray-400 text-sm mb-4">月別予約数</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="bookings" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status Distribution */}
        {chartData.length > 0 && (
          <div>
            <p className="text-gray-400 text-sm mb-4">ステータス分布</p>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700">
          <div>
            <p className="text-gray-400 text-sm">総予約数</p>
            <p className="text-2xl font-bold text-white">{bookings.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">完了率</p>
            <p className="text-2xl font-bold text-green-400">
              {bookings.length > 0 ? Math.round((bookings.filter(b => b.status === 'completed').length / bookings.length) * 100) : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
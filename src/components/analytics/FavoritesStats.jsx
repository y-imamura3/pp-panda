import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Heart } from 'lucide-react';

export default function FavoritesStats({ favorites }) {
  const stats = useMemo(() => {
    const dailyData = {};
    
    favorites.forEach(fav => {
      const date = new Date(fav.created_date);
      const key = date.toISOString().split('T')[0];
      dailyData[key] = (dailyData[key] || 0) + 1;
    });

    const cumulativeData = [];
    let cumulative = 0;
    Object.entries(dailyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([date, count]) => {
        cumulative += count;
        const d = new Date(date);
        cumulativeData.push({
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          count: cumulative,
        });
      });

    return {
      total: favorites.length,
      recentCount: favorites.filter(
        f => new Date(f.created_date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length,
      cumulativeData: cumulativeData.slice(-30),
    };
  }, [favorites]);

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-xl">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-6 h-6 text-pink-400" />
        <h3 className="text-xl font-bold text-white">お気に入り統計</h3>
      </div>

      <div className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-gray-400 text-xs mb-1">総お気に入り数</p>
            <p className="text-3xl font-bold text-pink-400">{stats.total}</p>
          </div>
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-gray-400 text-xs mb-1">30日間増加</p>
            <p className="text-3xl font-bold text-pink-300">+{stats.recentCount}</p>
          </div>
        </div>

        {/* Cumulative Trend */}
        {stats.cumulativeData.length > 0 && (
          <div>
            <p className="text-gray-400 text-sm mb-4">お気に入り推移</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.cumulativeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#ec4899"
                  strokeWidth={2}
                  dot={{ fill: '#ec4899', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Info */}
        <div className="pt-4 border-t border-gray-700 bg-black/20 rounded-lg p-4">
          <p className="text-gray-400 text-sm">
            💡 お気に入りが多いほど、プロフィールが見つけやすく、予約が増える傾向があります
          </p>
        </div>
      </div>
    </div>
  );
}
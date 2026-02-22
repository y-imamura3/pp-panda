import React from 'react';
import { LogOut, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminHeader({ user, onLogout }) {
  return (
    <div className="bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-pink-200">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900 font-bold text-xl bg-gradient-to-r from-pink-600 to-pink-500 bg-clip-text text-transparent">管理ダッシュボード</h1>
            <p className="text-sm text-gray-600">ぽっちゃりパンダ</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-gray-800 font-medium text-sm">{user?.full_name}</p>
            <p className="text-pink-600 text-xs font-medium">管理者</p>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="text-gray-700 hover:text-pink-600 hover:bg-pink-50 border-gray-300 hover:border-pink-300"
          >
            <LogOut className="w-5 h-5 mr-2" />
            <span className="hidden md:inline">ログアウト</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
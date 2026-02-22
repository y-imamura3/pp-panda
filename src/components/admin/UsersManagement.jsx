import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Search, UserPlus, Edit, Trash2, Mail, Shield, User, Calendar, MoreVertical, Coins, History } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import PPPointHistory from '../profile/PPPointHistory';

export default function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [editedRole, setEditedRole] = useState('');
  const [editedIsCast, setEditedIsCast] = useState(false);
  const [pointsDialogOpen, setPointsDialogOpen] = useState(false);
  const [pointsAmount, setPointsAmount] = useState('');
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  // Fetch PP Points for all users
  const { data: allPPPoints = [] } = useQuery({
    queryKey: ['ppPoints'],
    queryFn: () => base44.entities.PPPoint.list(),
  });

  // Invite user mutation
  const inviteUserMutation = useMutation({
    mutationFn: async ({ email, role }) => {
      await base44.users.inviteUser(email, role);
    },
    onSuccess: () => {
      toast.success('招待メールを送信しました');
      setInviteDialogOpen(false);
      setInviteEmail('');
      setInviteRole('user');
      queryClient.invalidateQueries(['users']);
    },
    onError: (error) => {
      toast.error('招待に失敗しました: ' + error.message);
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      await base44.entities.User.update(userId, data);
    },
    onSuccess: () => {
      toast.success('ユーザー情報を更新しました');
      setEditDialogOpen(false);
      setSelectedUser(null);
      queryClient.invalidateQueries(['users']);
    },
    onError: (error) => {
      toast.error('更新に失敗しました: ' + error.message);
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      await base44.entities.User.delete(userId);
    },
    onSuccess: () => {
      toast.success('ユーザーを削除しました');
      setDeleteDialogOpen(false);
      setSelectedUser(null);
      queryClient.invalidateQueries(['users']);
    },
    onError: (error) => {
      toast.error('削除に失敗しました: ' + error.message);
    },
  });

  // Charge points mutation
  const chargePointsMutation = useMutation({
    mutationFn: async ({ userEmail, amount }) => {
      const existingPoints = allPPPoints.find(p => p.user_email === userEmail);
      const newBalance = (existingPoints?.balance || 0) + amount;
      
      if (existingPoints) {
        await base44.entities.PPPoint.update(existingPoints.id, {
          balance: newBalance,
          total_charged: (existingPoints.total_charged || 0) + amount,
        });
      } else {
        await base44.entities.PPPoint.create({
          user_email: userEmail,
          balance: newBalance,
          total_charged: amount,
          total_gifted: 0,
        });
      }

      // 履歴を保存
      await base44.entities.PPPointTransaction.create({
        user_email: userEmail,
        transaction_type: 'admin_adjustment',
        amount: amount,
        balance_after: newBalance,
        description: `管理者によるポイントチャージ: ${amount}pt`,
        payment_method: '管理者チャージ',
      });
    },
    onSuccess: () => {
      toast.success('ポイントをチャージしました');
      setPointsDialogOpen(false);
      setPointsAmount('');
      setSelectedUser(null);
      queryClient.invalidateQueries(['ppPoints']);
    },
    onError: (error) => {
      toast.error('チャージに失敗しました: ' + error.message);
    },
  });

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditedRole(user.role);
    setEditedIsCast(user.is_cast || false);
    setEditDialogOpen(true);
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const handleInvite = () => {
    if (!inviteEmail) {
      toast.error('メールアドレスを入力してください');
      return;
    }
    inviteUserMutation.mutate({ email: inviteEmail, role: inviteRole });
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    updateUserMutation.mutate({
      userId: selectedUser.id,
      data: { 
        role: editedRole,
        is_cast: editedIsCast 
      },
    });
  };

  const handleDelete = () => {
    if (!selectedUser) return;
    deleteUserMutation.mutate(selectedUser.id);
  };

  const handleChargePoints = (user) => {
    setSelectedUser(user);
    setPointsAmount('');
    setPointsDialogOpen(true);
  };

  const handleViewHistory = (user) => {
    setSelectedUser(user);
    setHistoryDialogOpen(true);
  };

  const handlePointsSubmit = () => {
    if (!selectedUser || !pointsAmount) {
      toast.error('ポイント数を入力してください');
      return;
    }
    const amount = parseInt(pointsAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('有効なポイント数を入力してください');
      return;
    }
    chargePointsMutation.mutate({ userEmail: selectedUser.email, amount });
  };

  const getUserPoints = (userEmail) => {
    const points = allPPPoints.find(p => p.user_email === userEmail);
    return points?.balance || 0;
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      admin: 'bg-red-100 text-red-800 border-red-200',
      cast: 'bg-purple-100 text-purple-800 border-purple-200',
      user: 'bg-blue-100 text-blue-800 border-blue-200',
    };
    const roleLabels = {
      admin: '管理者',
      cast: 'キャスト',
      user: '一般ユーザー',
    };
    return (
      <Badge className={roleColors[role] || roleColors.user}>
        {roleLabels[role] || role}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <User className="w-6 h-6" />
                ユーザー管理
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                全ユーザー数: {filteredUsers.length}人
              </p>
            </div>
            <Button
              onClick={() => setInviteDialogOpen(true)}
              className="bg-gradient-to-r from-pink-500 to-pink-600 text-white"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              ユーザー招待
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="名前またはメールアドレスで検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="ロールで絞り込み" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべてのロール</SelectItem>
                <SelectItem value="admin">管理者</SelectItem>
                <SelectItem value="cast">キャスト</SelectItem>
                <SelectItem value="user">一般ユーザー</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <AnimatePresence>
          <div className="grid gap-4">
            {filteredUsers.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                          {user.full_name?.[0] || user.email?.[0] || 'U'}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg text-gray-900">
                              {user.full_name || 'ユーザー名なし'}
                            </h3>
                            {getRoleBadge(user.role)}
                            {user.is_cast && (
                              <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                                🐼 キャスト
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              {user.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              登録日: {new Date(user.created_date).toLocaleDateString('ja-JP')}
                            </span>
                            <span className="flex items-center gap-1 text-orange-600 font-medium">
                              <Coins className="w-4 h-4" />
                              {getUserPoints(user.email)}pt
                            </span>
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-5 h-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditUser(user)}>
                            <Edit className="w-4 h-4 mr-2" />
                            編集
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleChargePoints(user)}>
                            <Coins className="w-4 h-4 mr-2" />
                            ポイントチャージ
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewHistory(user)}>
                            <History className="w-4 h-4 mr-2" />
                            ポイント履歴
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            削除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {filteredUsers.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600">該当するユーザーが見つかりません</p>
                </CardContent>
              </Card>
            )}
          </div>
        </AnimatePresence>
      )}

      {/* Invite Dialog */}
      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新規ユーザー招待</DialogTitle>
            <DialogDescription>
              招待メールを送信して新しいユーザーを追加します
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">メールアドレス</label>
              <Input
                type="email"
                placeholder="user@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">ロール</label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">一般ユーザー</SelectItem>
                  <SelectItem value="cast">キャスト</SelectItem>
                  <SelectItem value="admin">管理者</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={handleInvite}
              disabled={inviteUserMutation.isPending}
              className="bg-gradient-to-r from-pink-500 to-pink-600"
            >
              {inviteUserMutation.isPending ? '送信中...' : '招待する'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ユーザー編集</DialogTitle>
            <DialogDescription>
              ユーザーのロールを変更できます
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium mb-2 block">ユーザー名</label>
                <Input value={selectedUser.full_name || ''} disabled />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">メールアドレス</label>
                <Input value={selectedUser.email} disabled />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">ロール</label>
                <Select value={editedRole} onValueChange={setEditedRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">一般ユーザー</SelectItem>
                    <SelectItem value="admin">管理者</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-purple-50 border-purple-200">
                <div className="space-y-0.5">
                  <Label htmlFor="is-cast-toggle" className="text-sm font-medium">
                    キャストフラグ
                  </Label>
                  <p className="text-xs text-gray-600">
                    ONにするとキャストダッシュボードにアクセス可能になります
                  </p>
                </div>
                <Switch
                  id="is-cast-toggle"
                  checked={editedIsCast}
                  onCheckedChange={setEditedIsCast}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={handleUpdateUser}
              disabled={updateUserMutation.isPending}
              className="bg-gradient-to-r from-pink-500 to-pink-600"
            >
              {updateUserMutation.isPending ? '更新中...' : '更新する'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ユーザー削除の確認</DialogTitle>
            <DialogDescription>
              本当にこのユーザーを削除しますか？この操作は取り消せません。
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <strong>ユーザー名:</strong> {selectedUser.full_name || '未設定'}
              </p>
              <p className="text-sm text-gray-700">
                <strong>メールアドレス:</strong> {selectedUser.email}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleteUserMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteUserMutation.isPending ? '削除中...' : '削除する'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Point History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>ポイント履歴 - {selectedUser?.full_name || selectedUser?.email}</DialogTitle>
            <DialogDescription>
              このユーザーのポイントチャージ・利用履歴
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="py-4">
              <PPPointHistory userEmail={selectedUser.email} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Points Charge Dialog */}
      <Dialog open={pointsDialogOpen} onOpenChange={setPointsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>PPポイントチャージ</DialogTitle>
            <DialogDescription>
              ユーザーにPPポイントをチャージします
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-1">
                  <strong>ユーザー:</strong> {selectedUser.full_name || '未設定'}
                </p>
                <p className="text-sm text-gray-700 mb-1">
                  <strong>メール:</strong> {selectedUser.email}
                </p>
                <p className="text-sm text-orange-600 font-semibold">
                  <strong>現在のポイント:</strong> {getUserPoints(selectedUser.email)}pt
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">チャージポイント数</label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={pointsAmount}
                  onChange={(e) => setPointsAmount(e.target.value)}
                  min="1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  チャージ後: {getUserPoints(selectedUser.email) + (parseInt(pointsAmount) || 0)}pt
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPointsDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={handlePointsSubmit}
              disabled={chargePointsMutation.isPending}
              className="bg-gradient-to-r from-orange-500 to-orange-600"
            >
              {chargePointsMutation.isPending ? 'チャージ中...' : 'チャージする'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}